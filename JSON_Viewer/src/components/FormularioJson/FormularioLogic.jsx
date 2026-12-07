import { useState } from 'react';

import { FormularioUI } from './FormularioUI.jsx';

export function Formulario( { onJsonSubmit } ){
    const [texto, setTexto] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [estaActivo, setEstaActivo] = useState(false);

    function handleChange(event){
        setTexto(event.target.value);
        setEstaActivo(event.target.value.trim() !== '');
    }

    function handleSubmit(event){
        event.preventDefault();

        try {
            const objeto = JSON.parse(texto);
            onJsonSubmit(objeto);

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

    function iniciarTemporizador() {
        if (!estaActivo) return;

        setEstaActivo(false);
        setMensaje('Error al subir el JSON. Por favor, verifica tu entrada.');
        setTimeout(() => {
            setMensaje('');
            setEstaActivo(true);
        }, 3000);
    }

    return (
        <FormularioUI
            texto={texto}
            mensaje={mensaje}
            estaActivo={estaActivo}
            onChange={handleChange}
            onSubmit={handleSubmit}
        />
    );
}