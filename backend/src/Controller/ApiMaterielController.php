<?php

namespace App\Controller;

use App\Entity\Materiel;
use App\Repository\CategorieRepository;
use App\Repository\MaterielRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/materiels')]
class ApiMaterielController extends AbstractController
{
    private const ETATS_AUTORISES = ['neuf', 'bon état', 'endommagé', 'hors service'];
    private const STATUTS_AUTORISES = ['disponible', 'affecté', 'en maintenance'];

    #[Route('', name: 'api_materiel_index', methods: ['GET'])]
   public function index(Request $request, MaterielRepository $repository): JsonResponse
    {
        $search = trim((string) $request->query->get('search', ''));
        $categorieId = $request->query->get('categorie');
        $statut = $request->query->get('statut');

        $qb = $repository->createQueryBuilder('m')
            ->leftJoin('m.categorie', 'c')
            ->addSelect('c')
            ->orderBy('m.id', 'DESC');

        if ($search !== '') {
            $qb->andWhere('m.nom LIKE :search OR m.reference LIKE :search')
               ->setParameter('search', '%' . $search . '%');
        }

        if (!empty($categorieId)) {
            $qb->andWhere('c.id = :catId')
               ->setParameter('catId', $categorieId);
        }

        if (!empty($statut)) {
            $qb->andWhere('m.statut = :statut')
               ->setParameter('statut', $statut);
        }

        $materiels = $qb->getQuery()->getResult();
        $data = array_map(fn(Materiel $m) => $this->serializeMateriel($m), $materiels);

        return $this->json($data);
    }
    #[Route('/{id}', name: 'api_materiel_show', methods: ['GET'])]
    public function show(Materiel $materiel): JsonResponse
    {
        $data = $this->serializeMateriel($materiel);
        $historique = [];

        if (method_exists($materiel, 'getAffectations')) {
            foreach ($materiel->getAffectations() as $aff) {
                $historique[] = [
                    'id' => $aff->getId(),
                    'employe' => $aff->getEmploye()->getNom() . ' ' . $aff->getEmploye()->getPrenom(),
                    'dateAffectation' => $aff->getDateAffectation()?->format('Y-m-d'),
                    'dateRestitution' => $aff->getDateRestitution()?->format('Y-m-d'),
                    'observation' => $aff->getObservation(),
                ];
            }
        }

        $data['historique'] = $historique;
        return $this->json($data);
    }

    #[Route('', name: 'api_materiel_create', methods: ['POST'])]
    public function create(
        Request $request,
        EntityManagerInterface $em,
        CategorieRepository $catRepo,
        MaterielRepository $matRepo
    ): JsonResponse {
        $payload = json_decode($request->getContent(), true);

        $validationError = $this->validatePayload($payload, $catRepo, $matRepo);
        if ($validationError) {
            return $this->json(['error' => $validationError], Response::HTTP_BAD_REQUEST);
        }

        $categorie = $catRepo->find($payload['categorieId']);

        $materiel = new Materiel();
        $materiel->setReference(trim($payload['reference']));
        $materiel->setNom(trim($payload['nom']));
        $materiel->setNumeroSerie(trim($payload['numeroSerie']));
        $materiel->setDateAcquisition(new \DateTimeImmutable($payload['dateAcquisition']));
        $materiel->setEtatPhysique($payload['etatPhysique']);
        $materiel->setStatut($payload['statut'] ?? 'disponible');
        $materiel->setObservations($payload['observations'] ?? null);
        $materiel->setCategorie($categorie);

        $em->persist($materiel);
        $em->flush();

        return $this->json($this->serializeMateriel($materiel), Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_materiel_update', methods: ['PUT'])]
    public function update(
        Materiel $materiel,
        Request $request,
        EntityManagerInterface $em,
        CategorieRepository $catRepo,
        MaterielRepository $matRepo
    ): JsonResponse {
        $payload = json_decode($request->getContent(), true);

        $validationError = $this->validatePayload($payload, $catRepo, $matRepo, $materiel->getId());
        if ($validationError) {
            return $this->json(['error' => $validationError], Response::HTTP_BAD_REQUEST);
        }

        $categorie = $catRepo->find($payload['categorieId']);

        $materiel->setReference(trim($payload['reference']));
        $materiel->setNom(trim($payload['nom']));
        $materiel->setNumeroSerie(trim($payload['numeroSerie']));
        $materiel->setDateAcquisition(new \DateTimeImmutable($payload['dateAcquisition']));
        $materiel->setEtatPhysique($payload['etatPhysique']);
        $materiel->setStatut($payload['statut']);
        $materiel->setObservations($payload['observations'] ?? null);
        $materiel->setCategorie($categorie);

        $em->flush();

        return $this->json($this->serializeMateriel($materiel));
    }

    #[Route('/{id}', name: 'api_materiel_delete', methods: ['DELETE'])]
    public function delete(Materiel $materiel, EntityManagerInterface $em): JsonResponse
    {
        if ($materiel->getStatut() === 'affecté') {
            return $this->json(
                ['error' => 'Suppression impossible : ce matériel est actuellement affecté à un employé.'],
                Response::HTTP_CONFLICT
            );
        }

        $em->remove($materiel);
        $em->flush();

        return $this->json(null, Response::HTTP_NO_CONTENT);
    }

    private function validatePayload(?array $payload, CategorieRepository $catRepo, MaterielRepository $matRepo, ?int $ignoreId = null): ?string
    {
        if (!$payload) {
            return 'Données invalides.';
        }

        $required = ['reference', 'nom', 'numeroSerie', 'dateAcquisition', 'etatPhysique', 'statut', 'categorieId'];
        foreach ($required as $field) {
            if (empty($payload[$field])) {
                return "Le champ '$field' est obligatoire.";
            }
        }

        if (!in_array($payload['etatPhysique'], self::ETATS_AUTORISES, true)) {
            return 'État physique non autorisé.';
        }

        if (!in_array($payload['statut'], self::STATUTS_AUTORISES, true)) {
            return 'Statut non autorisé.';
        }

        if (!$catRepo->find($payload['categorieId'])) {
            return 'La catégorie sélectionnée est introuvable.';
        }

        // Vérification de l'unicité de la référence
        $existing = $matRepo->findOneBy(['reference' => trim($payload['reference'])]);
        if ($existing && $existing->getId() !== $ignoreId) {
            return 'Cette référence existe déjà pour un autre matériel.';
        }

        return null;
    }

    private function serializeMateriel(Materiel $m): array
    {
        return [
            'id' => $m->getId(),
            'reference' => $m->getReference(),
            'nom' => $m->getNom(),
            'numeroSerie' => $m->getNumeroSerie(),
            'dateAcquisition' => $m->getDateAcquisition()?->format('Y-m-d'),
            'etatPhysique' => $m->getEtatPhysique(),
            'statut' => $m->getStatut(),
            'observations' => $m->getObservations(),
            'categorieId' => $m->getCategorie()?->getId(),
            'categorieNom' => $m->getCategorie()?->getNom(),
        ];
    }
}
