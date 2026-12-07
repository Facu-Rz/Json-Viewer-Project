import { useState } from 'react';

import { Formulario } from './components/FormularioJson/FormularioLogic.jsx';

function App(){
    const [json, setJson] = useState(null);
    const [nodosAbiertos, setNodosAbiertos] = useState(new Set(['root']));

    const TIPO_NODO = {
        OBJETO: 'objeto',
        ARRAY: 'array',
        PRIMITIVO: 'primitivo'
    };

    const estaTodoExpandido = json && nodosAbiertos.size === obtenerPaths(json).size;
    const estaTodoContraido = json && nodosAbiertos.size === 1;

    function toggleNodo(path, event){
        event.stopPropagation();
        setNodosAbiertos((prev) => {
            const nuevoSet = new Set(prev);
            if (nuevoSet.has(path)){
                nuevoSet.delete(path);
            } else {
                nuevoSet.add(path);
            }
            return nuevoSet;
        });
    }

    function visualizarJson(json) {
        return gestionarNodo({clave: null, valor: json, path: 'root'});
    }

    
    function renderizarArray(nodo) {
        return (
            <div key={nodo.path}>
                <div onClick={(event) => toggleNodo(nodo.path, event)} 
                style={{
                    cursor: 'pointer',
                    display: 'inline-block',
                    userSelect: 'none',
                    fontWeight: 'bold',
                    padding: '2px 6px'
                }}>
                    {'  '.repeat(nodo.depth)}
                    {`|${nodo.depth}| `}
                    {`${nodo.icono} ${nodo.claveFormateada} [${nodo.valor.length}]:`}
                </div>
            </div>
        );
    }

    function renderizarObjeto(nodo) {
        return (
                <div key={nodo.path}>
                    <div onClick={(event) => toggleNodo(nodo.path, event)}
                    style={{
                        cursor: 'pointer',
                        display: 'inline-block',
                        userSelect: 'none',
                        fontWeight: 'bold',
                        padding: '2px 6px'
                    }}>
                        {'  '.repeat(nodo.depth)}
                        {!nodo.esRaiz && `|${nodo.depth}| ${nodo.icono} ${nodo.claveFormateada}:`} 
                    </div>
                </div>
                );
    }

    function renderizarPrimitivo(nodo) {
            const separador = nodo.tipoPadre === TIPO_NODO.ARRAY ? '' : ': ';

            return (
                <div key={nodo.path} style={{ padding: '2px 6px'}}>
                    {'  '.repeat(nodo.depth)}
                    {`|${nodo.depth}| `}
                    {`${nodo.claveFormateada}${separador}${String(nodo.valor)}`}
                </div>
            );
    }

    function evaluarTipoElemento(valor){
        if (Array.isArray(valor)) {
            return TIPO_NODO.ARRAY;
        } else if (valor !== null && typeof valor === 'object') {
            return TIPO_NODO.OBJETO;
        } 

        return TIPO_NODO.PRIMITIVO;
    }

    function desestructurarObjeto(objeto, path){
        return Object.entries(objeto).map(([clave, valor]) => ({
            clave,
            valor,
            path : `${path}.${clave}`
        }));
    }

    function desestructurarArray(array, path){
        return array.map((valor, index) => ({
            clave : index,
            valor,
            path : `${path}[${index}]`
        }));
    }

    function prepararNodo(elemento, depth, tipoPadre){
        const tipo = evaluarTipoElemento(elemento.valor);
        const estaAbierto = nodosAbiertos.has(elemento.path);
        const esRaiz = elemento.path === 'root';

        const claveBase = tipoPadre === TIPO_NODO.ARRAY
            ? (tipo === TIPO_NODO.PRIMITIVO ? '· ' : null)
            : elemento.clave;

        return {
            ...elemento,
            tipo,
            tipoPadre,
            depth,
            estaAbierto,
            esRaiz,
            icono: estaAbierto ? '▼' : '▶',
            claveFormateada: representarClave(claveBase, tipo)
        };
    }

    function gestionarNodo(nodoInput, depth = 0, tipoPadre = null){
        const nodo = prepararNodo(nodoInput, depth,tipoPadre);
        const nodoRenderizado = renderizarValor(nodo);
        const resultados = [nodoRenderizado];

        if (nodo.tipo !== TIPO_NODO.PRIMITIVO && nodo.estaAbierto) {
            const elementos = nodo.tipo === TIPO_NODO.ARRAY
            ? desestructurarArray(nodo.valor, nodo.path)
            : desestructurarObjeto(nodo.valor, nodo.path)
            
            elementos.forEach((elemento) => {
                const resultadoHijo = gestionarNodo(elemento, depth + 1, nodo.tipo);

                resultados.push(...resultadoHijo);
            });
        }

        return resultados;
    }

    function renderizarValor(nodo) {
        switch (nodo.tipo) {
            case TIPO_NODO.ARRAY:
                return renderizarArray(nodo);
            
            case TIPO_NODO.OBJETO:
                return renderizarObjeto(nodo);

            case TIPO_NODO.PRIMITIVO:
                return renderizarPrimitivo(nodo);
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

    function obtenerPaths(json, path = 'root'){
        const nuevoSet = new Set();

        recorrerJson(json, path, nuevoSet);
        return nuevoSet;
    }

    function recorrerJson(json, currentPath, nuevoSet){
        if (Array.isArray(json)) {
            json.forEach((item, index) => {
                const nextPath = `${currentPath}[${index}]`;
                if (item !== null && typeof item === 'object') {
                    recorrerJson(item, nextPath, nuevoSet);
                }
            });
        } else {
            Object.entries(json).forEach(([clave, valor]) => {
                const nextPath = `${currentPath}.${clave}`;
                if (valor !== null && typeof valor === 'object') {
                    recorrerJson(valor, nextPath, nuevoSet);
                }
            });
        }

        nuevoSet.add(currentPath);
    }

    return (
        <div className="App">
            <h1>JSON Viewer</h1>
            <p>Este visualizador utiliza el parser JSON nativo de JavaScript.</p>

            <Formulario onJsonSubmit={(setJson)}/>
            
            <pre>
                {json && visualizarJson(json)}
            </pre>

            {json && (
                <>
                    <button onClick={() => setJson(null)}
                    style={{marginRight: '10px', marginBottom: '10px', userSelect: 'none'}}>Borrar JSON</button>
                    <button onClick={() => setNodosAbiertos(new Set(['root']))} disabled={estaTodoContraido}
                    style={{marginRight: '10px', marginBottom: '10px', userSelect: 'none'}}>Contraer Todo</button>
                    <button onClick={() => setNodosAbiertos(new Set(obtenerPaths(json)))} disabled={estaTodoExpandido}
                    style={{marginBottom: '10px', userSelect: 'none'}}>Expandir Todo</button>
                </>
            )}  

            <footer style={{marginTop: "6rem", paddingTop: "10px"}}>
                <hr />
                <h4>Limitaciones conocidas del sistema:</h4>
                <p>1- El estándar JSON no permite claves duplicadas.</p>
                <p>2- Si el archivo contiene claves repetidas, el parser de JavaScript conservará únicamente la última aparición.</p>
                <p>3- Como consecuencia, este visualizador no puede representar dichas claves.</p>
            </footer>
        </div>
    );
}

export default App;