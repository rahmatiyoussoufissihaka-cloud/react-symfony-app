<?php

namespace App\Controller;

use App\Entity\Categorie;
use App\Repository\CategorieRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/categories')]
class ApiCategorieController extends AbstractController
{
    #[Route('', name: 'api_categorie_index', methods: ['GET'])]
    public function index(CategorieRepository $repository): JsonResponse
    {
        $categories = $repository->findBy([], ['id' => 'DESC']);
        $data = array_map(fn(Categorie $c) => [
            'id' => $c->getId(),
            'nom' => $c->getNom(),
            'description' => $c->getDescription(),
            'materielsCount' => $c->getMateriels()->count(),
        ], $categories);

        return $this->json($data);
    }

    #[Route('', name: 'api_categorie_create', methods: ['POST'])]
    public function create(Request $request, EntityManagerInterface $em): JsonResponse
    {
        $payload = json_decode($request->getContent(), true);
        if (empty($payload['nom'])) {
            return $this->json(['error' => 'Le nom est obligatoire.'], Response::HTTP_BAD_REQUEST);
        }

        $categorie = new Categorie();
        $categorie->setNom(trim($payload['nom']));
        $categorie->setDescription($payload['description'] ?? null);

        $em->persist($categorie);
        $em->flush();

        return $this->json([
            'id' => $categorie->getId(),
            'nom' => $categorie->getNom(),
            'description' => $categorie->getDescription(),
        ], Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_categorie_update', methods: ['PUT'])]
    public function update(Categorie $categorie, Request $request, EntityManagerInterface $em): JsonResponse
    {
        $payload = json_decode($request->getContent(), true);
        if (empty($payload['nom'])) {
            return $this->json(['error' => 'Le nom est obligatoire.'], Response::HTTP_BAD_REQUEST);
        }

        $categorie->setNom(trim($payload['nom']));
        $categorie->setDescription($payload['description'] ?? null);

        $em->flush();

        return $this->json([
            'id' => $categorie->getId(),
            'nom' => $categorie->getNom(),
            'description' => $categorie->getDescription(),
        ]);
    }

    #[Route('/{id}', name: 'api_categorie_delete', methods: ['DELETE'])]
    public function delete(Categorie $categorie, EntityManagerInterface $em): JsonResponse
    {
        if (count($categorie->getMateriels()) > 0) {
            return $this->json(
                ['error' => 'Suppression impossible : cette catégorie contient encore du matériel.'],
                Response::HTTP_CONFLICT
            );
        }

        $em->remove($categorie);
        $em->flush();

        return $this->json(null, Response::HTTP_NO_CONTENT);
    }
}
