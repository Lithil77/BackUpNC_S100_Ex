import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap';
import Header from './Header';
import Sidebar from './Sidebar';
import ExchangeSets from './exchangeSet/ExchangeSets';
import Content from './content/Content';
import { useColor } from '../../../Context/ColorContext';
import WorkspaceForm from './workspace/WorkspaceForm';
import { useS100ExchangeSet } from './Context/S100ExchangeSetContext';


function Dashboard() {

    const { backgroundColor, textColor, borderColor } = useColor();
    const [activeSection, setActiveSection] = useState('exchange-sets');
    const [showSidebar, setShowSidebar] = useState(false);

    const { workspaceList, exchangeSets, isLoading } = useS100ExchangeSet();

    useEffect(() => {
        const style = document.createElement('style');
        style.id = 'dashboard-custom-styles';
        style.innerHTML = `
            /* DataTables Pagination Styling for Active State */
            div.dt-container .dt-paging .dt-paging-button.current {
                color: ${textColor} !important;
                border: 1px solid ${borderColor} !important;
                background: ${backgroundColor} !important;
            }
            .page-item.active .page-link {
                background: ${backgroundColor} !important;
                border: 1px solid ${borderColor} !important;
                color: ${textColor} !important;
                box-shadow: none;
            }

            /* DataTables Pagination Styling for Hover/Active State */
            div.dt-container .dt-paging .dt-paging-button:hover,
            div.dt-container .dt-paging .dt-paging-button.current:hover,
            div.dt-container .dt-paging .dt-paging-button:active {
                background: ${borderColor} !important;
                border: 1px solid ${backgroundColor} !important;
                color: ${backgroundColor} !important;
                box-shadow: none;
            }
            
            /* Custom Alert Styling - Extracted for cleaner component rendering */
            .no-data-alert {
                height: 30vh;
                border-radius: 20px;
                padding: 2rem;
                gap: 1rem;
                border: none;
                background: linear-gradient(145deg, #fffaf0 0%, #ffe0b3 100%) !important;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
                transition: transform 0.3s ease, box-shadow 0.3s ease;
            }
            .no-data-alert:hover {
                transform: translateY(-5px);
                box-shadow: 0 15px 30px rgba(0,0,0,0.15);
            }
            .no-data-alert i {
                font-size: 3rem;
                color: #ff8c00; /* A distinct alert color */
            }
            .no-data-alert > div { /* Target the text container */
                font-size: 1.2rem;
                font-weight: 500;
                line-height: 1.5;
                color: #333;
            }
        `;

        document.head.appendChild(style);

        return () => {
            const existingStyle = document.getElementById('dashboard-custom-styles');
            if (existingStyle) {
                document.head.removeChild(existingStyle);
            }
        };
    }, [backgroundColor, textColor, borderColor]);
    

    const renderAlert = (message, section) => {
        return (
            <div className='p-3'>
                <Alert
                    variant="light"
                    className="d-flex flex-column justify-content-center align-items-center text-center shadow-lg no-data-alert"
                >
                    <i className={`bi bi-${section === 'workspaces' ? 'exclamation-triangle-fill' : 'file-earmark-text'}`}></i>
                    <div>
                        {message}
                    </div>
                </Alert>
            </div>
        );
    };

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="d-flex justify-content-center align-items-center w-100 h-100" style={{ minHeight: '300px' }}>
                    <Spinner animation="border" variant="primary" />
                </div>
            );
        }

        switch (activeSection) {
            case 'workspaces':
                return (
                    <WorkspaceForm />
                );
            case 'exchange-sets':
                return (
                    <>
                        {workspaceList.length > 0 ? (
                            <ExchangeSets />
                        ) : (
                            renderAlert('No workspaces available. Please create one in Settings.', 'workspaces')
                        )}
                    </>
                );
            case 'content':
                return (
                    <>
                        {exchangeSets.length > 0 ? (
                            <Content />
                        ) : (
                            renderAlert('No content available. Please create an exchange set.', 'content')
                        )}
                    </>
                );
            default:
                // Default to WorkspaceForm (assuming this is the 'Settings' section)
                return <WorkspaceForm />;
        }
    };

    return (
        <div className="app d-flex flex-column vh-100">
            <Header
                setShowSidebar={setShowSidebar}
                setActiveSection={setActiveSection}
                activeSection={activeSection}
            />
            <Container fluid className="main-container flex-grow-1 p-0">
                <Row className="h-100 g-0">
                    <Col md={3} lg={2} className="d-none d-md-block sidebar-col">
                        <Sidebar
                            activeSection={activeSection}
                            setActiveSection={setActiveSection}
                            showSidebar={showSidebar}
                            setShowSidebar={setShowSidebar}
                        />
                    </Col>
                    <Col xs={12} md={9} lg={10} className="content-col d-flex flex-column p-2" style={{ overflowY: 'auto' }}>
                        <div className="content-wrapper flex-grow-1">
                            {renderContent()}
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    );
}

export default Dashboard;
