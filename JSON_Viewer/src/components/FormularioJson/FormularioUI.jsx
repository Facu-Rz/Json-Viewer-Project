export function FormularioUI({ texto, mensaje, estaActivo, onChange, onSubmit }) {
    return (
        <div>
            <form onSubmit={onSubmit}>
                    <textarea placeholder="Pega tu JSON aquí..." value={texto} onChange={onChange}
                    style={{
                        width: "100%",
                        height: "180px",
                        fontFamily: "monospace"
                    }}></textarea>
                    <button type="submit" disabled={!estaActivo}>Enviar</button>
            </form>

            {mensaje && <p>{mensaje}</p>}
        </div>
    );
}

