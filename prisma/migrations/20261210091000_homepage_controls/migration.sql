-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "showOnHome" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Setting" ADD COLUMN     "homeFeaturedOn" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "homeFeaturedTitle" TEXT NOT NULL DEFAULT 'Curated for You',
ADD COLUMN     "homeNewOn" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "homeNewTitle" TEXT NOT NULL DEFAULT 'New Arrivals',
ADD COLUMN     "homeSaleOn" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "homeSaleTitle" TEXT NOT NULL DEFAULT 'Top Sale',
ADD COLUMN     "homeSectionCount" INTEGER NOT NULL DEFAULT 8,
ADD COLUMN     "themeAccent" TEXT NOT NULL DEFAULT '#C6A16A',
ADD COLUMN     "themeBackground" TEXT NOT NULL DEFAULT '#F8F4ED',
ADD COLUMN     "themePrimary" TEXT NOT NULL DEFAULT '#753E50',
ADD COLUMN     "themeText" TEXT NOT NULL DEFAULT '#39302F';
