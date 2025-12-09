import React from 'react';
import { Navbar, Container, Button } from 'react-bootstrap';
import { useColor } from '../../../Context/ColorContext';
import logo from '../../../assets/images/logo2.png';
import { StyledButton } from '../../Reusable/StyledComponent';
import PropTypes from 'prop-types';

const Header = ({ setShowSidebar, setActiveSection }) => {
    const { backgroundColor, textColor, borderColor } = useColor();

    const handleNavigate = (section) => {
        setActiveSection(section);
    };

    return (
        <Navbar
            sticky="top"
            style={{
                backgroundColor: backgroundColor,
                color: textColor,
                borderBottom: `1px solid ${borderColor}`,
                height: '56px'
            }}
            className="w-100"
        >
            <Container fluid className="d-flex align-items-center justify-content-between">
                <Navbar.Brand href="#" className="d-flex align-items-center">
                    <img
                        alt="logo"
                        src={logo}
                        style={{
                            width: '40px',
                            height: '40px',
                            objectFit: 'contain'
                        }}
                        className="me-2"
                    />
                    <span className="d-none d-sm-inline" style={{ fontSize: '1.25rem', color: textColor }}>
                        S-100 Exchange Set Builder
                    </span>
                    <span className="d-inline d-sm-none" style={{ fontSize: '1rem', color: textColor }}>
                        S-100 Exchange Set Builder
                    </span>
                </Navbar.Brand>

                <div className="d-flex align-items-center">
                    <StyledButton
                        variant="primary"
                        title="Menu"
                        className="me-2 d-md-none"
                        onClick={() => setShowSidebar(true)}
                    >
                        ☰
                    </StyledButton>

                    <Button
                        variant="link"
                        title="Settings"
                        style={{
                            color: textColor,
                            fontSize: '1.4rem',
                            padding: '0.5rem',
                            border: `1px solid ${borderColor}`,
                            borderRadius: '50%',
                            backgroundColor: backgroundColor,
                            width: '40px',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'background-color 0.2s ease, color 0.2s ease',
                            boxSizing: 'border-box'
                        }}
                        onClick={() => handleNavigate('workspaces')}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = borderColor;
                            e.currentTarget.style.color = backgroundColor;
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = backgroundColor;
                            e.currentTarget.style.color = textColor;
                        }}
                    >
                        <i className="bi bi-gear"></i>
                    </Button>
                </div>
            </Container>
        </Navbar>
    );
};

Header.propTypes = {
    setShowSidebar: PropTypes.func.isRequired,
    setActiveSection: PropTypes.func.isRequired,
};

export default Header;
