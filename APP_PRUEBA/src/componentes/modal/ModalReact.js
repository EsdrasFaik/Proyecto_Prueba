import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';
Modal.setAppElement('#root');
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

const ModalReact = (props) => {
    const [modalIsOpen, setModalIsOpen] = useState(false);
    const openModal = () => setModalIsOpen(true); 
    const closeModal = () => setModalIsOpen(false);
    return (
        <>
            <button type="button" className={props.estiloBoton} onClick={openModal}>
                {props.nombreBoton}
                <i className={props.iconBoton}/>
            </button>
            <Modal
            isOpen={modalIsOpen} onRequestClose={closeModal} contentLabel={props.titulo}
            >
                <div className={"modal-dialog " + props.size}>
                    <div className="modal-content">
                        <div className="modal-header">
                            <h4 className="modal-title">{props.titulo}</h4>
                            <button type="button" className="close" onClick={closeModal}>
                                <span aria-hidden="true">×</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            {props.children}
                        </div>
                        <div className="modal-footer justify-content-between">
                            {props.pie}
                            <button type="button" className="btn btn-default" data-dismiss="modal" onClick={closeModal}>Cerrar</button>
                        </div>
                    </div>
                </div>
            </Modal>
        </>
    );
}

export default ModalReact;