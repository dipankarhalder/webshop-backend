export interface PaginationOptions {
    page: number;
    limit: number;
    skip: number;
    projection?: Record<string, 1>;
}

export const parsePagination = (
    query: Record<string, unknown> = {},
    body: Record<string, unknown> = {}
): PaginationOptions => {
    const rawPage = Number(query.page ?? body.page ?? 1);
    const rawLimit = Number(query.limit ?? body.limit ?? 50);

    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
    const limit =
        Number.isFinite(rawLimit) && rawLimit >= 1
            ? Math.min(Math.floor(rawLimit), 100)
            : 50;
    const skip = (page - 1) * limit;

    const rawFields = query.fields ?? body.fields;
    let projection: Record<string, 1> | undefined;
    if (typeof rawFields === 'string' && rawFields.trim().length > 0) {
        projection = {};
        for (const field of rawFields.split(',')) {
            const trimmed = field.trim();
            if (trimmed) {
                projection[trimmed] = 1;
            }
        }
    }

    return { page, limit, skip, projection };
};
