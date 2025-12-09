import React from 'react';
import { Nav, Offcanvas } from 'react-bootstrap';
import { useColor } from '../../../Context/ColorContext';
import PropTypes from 'prop-types';

const Sidebar = ({ activeSection, setActiveSection, showSidebar, setShowSidebar }) => {
    const { backgroundColor, textColor, borderColor } = useColor();

    const navItems = [
        { key: 'exchange-sets', label: 'Exchange Sets', iconClass: 'bi-arrow-left-right' },
        { key: 'content', label: 'Content', iconClass: 'bi-file-earmark-text' }
    ];

    const sidebarStyle = {
        backgroundColor: backgroundColor,
        color: textColor,
        borderRight: `1px solid ${borderColor}`,
        minHeight: 'calc(100vh - 60px)',
        width: `auto`,
        padding: '1rem',
        boxShadow: '2px 0 8px rgba(0, 0, 0, 0.1)',
        transition: 'width 0.3s ease'
    };

    const linkStyle = {
        color: textColor,
        padding: '0.75rem 1rem',
        borderRadius: '12px',
        transition: 'background-color 0.2s ease, transform 0.1s ease',
        display: 'flex',
        alignItems: 'center',
        marginBottom: '8px',
        fontSize: '1rem',
        textDecoration: 'none'
    };

    const activeLinkStyle = {
        backgroundColor: borderColor,
        color: 'black',
        fontWeight: '600'
    };

    const hoverStyle = {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        transform: 'translateX(4px)',
    };

    return (
        <>
            <div className="d-none d-md-block" style={sidebarStyle}>
                <Nav className="flex-column">
                    {navItems.map(item => (
                        <Nav.Link
                            key={item.key}
                            onClick={() => setActiveSection(item.key)}
                            style={{
                                ...linkStyle,
                                ...(activeSection === item.key ? activeLinkStyle : {}),
                            }}
                            onMouseEnter={(e) => {
                                if (activeSection !== item.key) {
                                    Object.assign(e.target.style, hoverStyle);
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (activeSection !== item.key) {
                                    e.target.style.backgroundColor = 'transparent';
                                    e.target.style.transform = 'none';
                                }
                            }}
                        >
                            <i className={`bi ${item.iconClass} me-3`} style={{ fontSize: '1.2rem', width: '24px' }}></i>
                            <span>{item.label}</span>
                        </Nav.Link>
                    ))}
                </Nav>
            </div>

            <Offcanvas show={showSidebar} onHide={() => setShowSidebar(false)} placement="start">
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>
                        <span className="d-inline d-sm-none" style={{ fontSize: '1.2rem', color: backgroundColor }}>
                            Exchange Set Builder
                        </span>
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body style={{ backgroundColor: backgroundColor, color: textColor }}>
                    <Nav className="flex-column">
                        {navItems.map(item => (
                            <Nav.Link
                                key={item.key}
                                onClick={() => {
                                    setActiveSection(item.key);
                                    setShowSidebar(false);
                                }}
                                style={{
                                    ...linkStyle,
                                    ...(activeSection === item.key ? activeLinkStyle : {}),
                                }}
                                onMouseEnter={(e) => {
                                    if (activeSection !== item.key) {
                                        Object.assign(e.target.style, hoverStyle);
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (activeSection !== item.key) {
                                        e.target.style.backgroundColor = 'transparent';
                                        e.target.style.transform = 'none';
                                    }
                                }}
                            >
                                <i className={`bi ${item.iconClass} me-3`} style={{ fontSize: '1.2rem', width: '24px' }}></i>
                                <span>{item.label}</span>
                            </Nav.Link>
                        ))}
                    </Nav>
                </Offcanvas.Body>
            </Offcanvas>
        </>
    );
};

Sidebar.propTypes = {
    activeSection: PropTypes.string.isRequired,
    setActiveSection: PropTypes.func.isRequired,
    showSidebar: PropTypes.bool.isRequired,
    setShowSidebar: PropTypes.func.isRequired,
};

export default Sidebar;
