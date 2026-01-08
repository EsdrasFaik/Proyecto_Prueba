import React, { useState, useEffect } from 'react';
import $ from 'jquery';

/**
 * Para el size
 * modal-sm
 * modal-lg
 * modal-xl
 */

const customStyles = {
    content: {
        top: '50%',
        left: '50%',
        right: 'auto',
        bottom: 'auto',
        marginRight: '-50%',
        transform: 'translate(-50%, -50%)',
    },
};

const ModalSencillo = (props) => {
    useEffect(() => { 
        const modalId = '#modal-default'; // Evento que se dispara cuando el modal se abre 
        $(modalId).on('modal fade show', () => { 
            console.log('Modal abierto'); 
            if (props.onOpen) { 
                props.onOpen(); 
            } 
        }); // Evento que se dispara cuando el modal se cierra 
        $(modalId).on('modal fade', () => { 
            console.log('Modal cerrado'); 
            if (props.onClose) { 
                props.onClose(); 
            } 
        });
       
    }, []);
    return (
        <>
            <button type="button" className={props.estiloBoton} data-toggle="modal" data-target="#modal-default" onClick={props.openModal}>
                {props.nombreBoton}
                <i className={props.iconBoton}/>
            </button>
            <div className="modal fade" id="modal-default" tabIndex="-1" aria-hidden="true">
                <div className={"modal-dialog " + props.size}>
                    <div className="modal-content">
                        <div className="modal-header">
                            <h4 className="modal-title">{props.titulo}</h4>
                            <button type="button" className="close" data-dismiss="modal" aria-label="Close" onClick={props.closeModal}>
                                <span aria-hidden="true">×</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            {props.children}
                        </div>
                        <div className="modal-footer justify-content-between">
                            {props.pie}
                            <button type="button" className="btn btn-default" data-dismiss="modal" onClick={props.closeModal}>Cerrar</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default ModalSencillo;