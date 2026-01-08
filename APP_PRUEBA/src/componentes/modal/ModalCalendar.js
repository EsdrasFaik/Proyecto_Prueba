import React from "react";
import { Modal } from "react-bootstrap";

const ModalCalendar = (props) => {
    const closeModal = () => props.setModalIsOpen(false);

    return (
        <Modal
            show={props.modalIsOpen}
            onHide={closeModal}
            size={props.size || "lg"}
            className="modal fade"
        >
            <div className="modal-content">
                <div className="modal-header">
                    <h4 className="modal-title">{props.titulo}</h4>
                    <button
                        type="button"
                        className="close"
                        data-dismiss="modal"
                        aria-label="Close"
                        onClick={closeModal}
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                </div>
                <div className="modal-body">{props.children}</div>
                <div className="modal-footer justify-content-end">
                    {props.pie}
                </div>
            </div>
        </Modal>
    );
};

export default ModalCalendar;