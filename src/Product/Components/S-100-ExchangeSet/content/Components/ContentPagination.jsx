import React from "react";
import { Pagination } from "react-bootstrap";
import PropTypes from "prop-types";

const ContentPagination = ({
    totalItems,
    currentPage,
    setCurrentPage,
    loading,
}) => {

    const itemsPerPage = 5;

    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const startIndex = (currentPage - 1) * itemsPerPage;

    return (
        <div className="d-flex justify-content-between align-items-center flex-wrap">
            <small className="text-muted">
                Showing {totalItems > 0 ? startIndex + 1 : 0} to{" "}
                {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems} entries
            </small>

            <Pagination className="mb-0 mt-2 mt-md-0">
                <Pagination.First onClick={() => setCurrentPage(1)} disabled={currentPage === 1 || loading} />
                <Pagination.Prev onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1 || loading} />

                {[...Array(totalPages)].map((_, idx) => {
                    const page = idx + 1;
                    if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                        return (
                            <Pagination.Item
                                key={page}
                                active={page === currentPage}
                                onClick={() => setCurrentPage(page)}
                                disabled={loading}
                            >
                                {page}
                            </Pagination.Item>
                        );
                    }
                    if (page === currentPage - 2 || page === currentPage + 2)
                        return <Pagination.Ellipsis key={page} disabled />;
                    return null;
                })}

                <Pagination.Next onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages || loading} />
                <Pagination.Last onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages || loading} />
            </Pagination>
        </div>
    );
};

ContentPagination.propTypes = {
    totalItems: PropTypes.number.isRequired, 
    currentPage: PropTypes.number.isRequired, 
    setCurrentPage: PropTypes.func.isRequired,
    loading: PropTypes.bool.isRequired, 
};

export default ContentPagination;
