import React from 'react';
import { Button } from 'react-bootstrap';
import Swal from 'sweetalert2';
import PropTypes from 'prop-types';
import './ConfirmAlert.css';

const ConfirmAlert = ({ message, handleDelete, flag }) => {

    const handleClick = () => {
        const options = {
            text: message,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Confirm',
            cancelButtonText: 'Cancel',
        };

        Swal.fire(options).then((result) => {
            if (result.isConfirmed) {
                handleDelete();
                Swal.fire({
                    title: 'Success!',
                    icon: 'success',
                    timer: 3000
                });
            }
        });
    };

    return (
        <>
            {flag === true ? (
                <i 
                    className='bi bi-x-lg text-danger px-2' 
                    title='Delete' 
                    onClick={handleClick} 
                    onMouseEnter={(e) => e.currentTarget.classList.add('border-primary', 'bg-light')}
                    onMouseLeave={(e) => e.currentTarget.classList.remove('border-primary', 'bg-light')}
                ></i>
            ) : (
                <Button className='ms-2' variant='danger'>
                    <i className='bi bi-trash' title='Delete' onClick={handleClick}></i>
                </Button>
            )}
        </>
    );
};

ConfirmAlert.propTypes = {
  message: PropTypes.string.isRequired,
  handleDelete: PropTypes.func.isRequired,
  flag: PropTypes.bool.isRequired,
};

export default ConfirmAlert;
