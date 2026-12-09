import type { PageServerLoad } from './$types';
import { getDb } from '$lib/server/db';
import { user, products, services, wishes, requests, transactions } from '$lib/server/db/schema';
import { count, sql, desc, gte } from 'drizzle-orm';

export const load: PageServerLoad = async ({ platform }) => {
    const db = getDb(platform?.env);

    // 1. User Stats: Total + New Users Per Month (last 6 months)
    const totalUsers = await db.select({ value: count() }).from(user);

    // Build the last 6 months (including current) as 'YYYY-MM' strings
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const startMonth = `${sixMonthsAgo.getFullYear()}-${String(sixMonthsAgo.getMonth() + 1).padStart(2, '0')}`;

    // Count NEW users per month (only last 6 months)
    const rawTrend = await db
        .select({
            month: sql<string>`strftime('%Y-%m', ${user.dateCreated})`,
            count: count(),
        })
        .from(user)
        .where(gte(sql`strftime('%Y-%m', ${user.dateCreated})`, sql`${startMonth}`))
        .groupBy(sql`strftime('%Y-%m', ${user.dateCreated})`)
        .orderBy(sql`strftime('%Y-%m', ${user.dateCreated})`);

    // Fill in missing months with 0 so the trend line is continuous
    const trendMap = new Map(rawTrend.map(r => [r.month, r.count]));
    const labels: string[] = [];
    const trend: number[] = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        labels.push(key);
        trend.push(trendMap.get(key) ?? 0);
    }

    // 2. Item Stats
    const [pCount, sCount, wCount, rCount] = await Promise.all([
        db.select({ value: count() }).from(products),
        db.select({ value: count() }).from(services),
        db.select({ value: count() }).from(wishes),
        db.select({ value: count() }).from(requests),
    ]);

    const topProductCats = await db
        .select({ category: products.category, count: count() })
        .from(products)
        .groupBy(products.category)
        .orderBy(desc(count()))
        .limit(3);

    const topServiceCats = await db
        .select({ category: services.category, count: count() })
        .from(services)
        .groupBy(services.category)
        .orderBy(desc(count()))
        .limit(3);

    // 3. Points Stats
    const pointsStats = await db
        .select({
            kind: transactions.kind,
            total: sql<number>`sum(${transactions.points})`,
            txCount: count(),
        })
        .from(transactions)
        .groupBy(transactions.kind);

    const grandTotalPoints = await db
        .select({ sum: sql<number>`sum(${transactions.points})` })
        .from(transactions);

    return {
        userStats: {
            total: totalUsers[0].value,
            trend,          // array of 6 numbers (new users per month)
            labels,         // array of 6 'YYYY-MM' strings for the x-axis
        },
        itemStats: {
            counts: {
                products: pCount[0].value,
                services: sCount[0].value,
                wishes: wCount[0].value,
                requests: rCount[0].value,
            },
            topProducts: topProductCats,
            topServices: topServiceCats,
        },
        pointStats: {
            total: grandTotalPoints[0].sum || 0,
            breakdown: pointsStats,
        },
    };
};

