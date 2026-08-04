import { useState } from 'react';

function App(){
    const [texto, setTexto] = useState('');
    const [json, setJson] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [estaActivo, setEstaActivo] = useState(false);

    const TIPO_NODO = {
        OBJETO: 'objeto',
        ARRAY: 'array',
        PRIMITIVO: 'primitivo'
    };

    
    function handleChange(event){
        setTexto(event.target.value);
        setEstaActivo(event.target.value.trim() !== '');
    }

    function iniciarTemporizador() {
        if (!estaActivo) return;

        setEstaActivo(false);
        setMensaje('Error al subir el JSON. Por favor, verifica tu entrada.');
        setTimeout(() => {
            setMensaje('');
            setEstaActivo(true);
        }, 3000);
    }

    function handleSubmit(event){
        event.preventDefault();

        try {
            const objeto = JSON.parse(texto);
            setJson(objeto);

            console.log(objeto);

            setMensaje('¡Subido correctamente!');
            setTimeout(() => setMensaje(''), 3000); // Limpiar el mensaje después de 3 segundos

            setTexto(''); // Limpiar el textarea después de enviar
            setEstaActivo(false); // Desactivar el botón después de enviar
        } catch (error) {
            console.error("El JSON no es válido:", error);

            iniciarTemporizador();
        }
    }

    function visualizarJson(json, depth = 0, path = '') {
        if (Array.isArray(json)){
            return renderizarValor(null, json, 0, "root");
        } else {
            return Object.entries(json).map(([clave, valor]) => {
            const currentPath = path ? `${path}.${clave}` : clave;

            return renderizarValor(clave, valor, depth, currentPath);
        });
        }    
    }

    function renderizarArray(clave, array, depth, path) {
        return (
            <div key={path}>{'   '.repeat(depth)}{`|${depth}| ` + representarClave(clave, TIPO_NODO.ARRAY) + `[${array.length}]`}: 
            {array.map((item, index) => {
                const itemPath = `${path}[${index}]`;
                return (
                <div key={itemPath}>
                    {item !== null && typeof item === 'object'
                        ? renderizarValor(null, item, depth + 1, itemPath)
                        : renderizarValor('·', item, depth + 1, itemPath)}
                </div>
                );
            })}
            </div>
        );
    }

    function renderizarObjeto(clave, objeto, depth, path) {
        return (
                <div key={path}>
                    {'   '.repeat(depth)}
                    {`|${depth}| `}{representarClave(clave, TIPO_NODO.OBJETO)}:
                    <div>{visualizarJson(objeto, depth + 1, path)}</div>
                </div>
                );
    }

    function renderizarPrimitivo(clave, valor, depth, path) {
        const separador = clave === '·' ? '' : ': ';

        return (
                <div key={path}>
                    {'   '.repeat(depth)}
                    {`|${depth}| `}{representarClave(clave, TIPO_NODO.PRIMITIVO)}
                    {separador}
                    {String(valor)}
                </div>
        );
    }

    function renderizarValor(clave, valor, depth, path) {
        if (Array.isArray(valor)) {
            return renderizarArray(clave, valor, depth, path);
        } else if (typeof valor === 'object' && valor !== null) {
            return renderizarObjeto(clave, valor, depth, path);
        } else {
            return renderizarPrimitivo(clave, valor, depth, path);
        }
    }

    function representarClave(clave, tipoNodo){
        switch (tipoNodo){
            case TIPO_NODO.OBJETO:
                return clave === null || clave === undefined
                ? '<Objeto>'
                : `${clave}`;
            case TIPO_NODO.ARRAY:
                return clave === null || clave === undefined
                ? '<Array>'
                : `${clave}`;
            case TIPO_NODO.PRIMITIVO:
                return clave === null || clave === undefined
                ? '<Primitivo>'
                : `${clave}`;

            default: return '<Sin Nombre>';
        }
    }

    return (
        <div className="App">
            <h1>JSON Viewer</h1>
            <p>Welcome to the JSON Viewer application!</p>

            <form onSubmit={handleSubmit}>
                <textarea placeholder="Pega tu JSON aquí..." value={texto} onChange={handleChange}></textarea>
                <button type="submit" disabled={!estaActivo}>Enviar</button>
            </form>

            {mensaje && <p>{mensaje}</p>}

            {json && (
                <>
                    <pre>{json && visualizarJson(json)}</pre>
                    <button onClick={() => setJson(null)}>Borrar JSON</button>
                </>
            )}  
        </div>
    );
}

export default App;