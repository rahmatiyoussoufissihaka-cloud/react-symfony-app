export function Input({type, value, onChange, placeholder,  required = false }){
    return (
        <input
         type={type} 
        value={value} 
        onChange={(e)=>onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="form-control border-2 shadow-sm"  />
    )
}