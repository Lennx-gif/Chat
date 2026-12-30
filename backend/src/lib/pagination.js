export const parsePagination = (query, defaultLimit) => {
    const page = query.page === undefined ? 1 : Number(query.page);
    const limit = query.limit === undefined ? defaultLimit : Number(query.limit);

    if (!Number.isSafeInteger(page) || page < 1) {
        return { error: "page must be a positive integer" };
    }
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
        return { error: "limit must be an integer between 1 and 100" };
    }

    const skip = (page - 1) * limit;
    if (!Number.isSafeInteger(skip)) {
        return { error: "page is too large" };
    }

    return { page, limit, skip };
};

export const buildPagination = (page, limit, total) => {
    const totalPages = Math.ceil(total / limit);
    return {
        page,
        limit,
        total,
        totalPages,
        hasPreviousPage: page > 1 && totalPages > 0,
        hasNextPage: page < totalPages,
    };
};

export const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
