-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(320) NOT NULL,
    `emailVerified` DATETIME(3) NULL,
    `passwordHash` VARCHAR(255) NULL,
    `displayName` VARCHAR(120) NULL,
    `image` VARCHAR(2048) NULL,
    `countryCode` VARCHAR(2) NOT NULL DEFAULT 'AR',
    `onboardingCompleted` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `accounts` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `type` VARCHAR(50) NOT NULL,
    `provider` VARCHAR(80) NOT NULL,
    `providerAccountId` VARCHAR(191) NOT NULL,
    `refresh_token` TEXT NULL,
    `access_token` TEXT NULL,
    `expires_at` INTEGER NULL,
    `token_type` VARCHAR(50) NULL,
    `scope` VARCHAR(255) NULL,
    `id_token` TEXT NULL,
    `session_state` VARCHAR(255) NULL,

    INDEX `accounts_userId_idx`(`userId`),
    UNIQUE INDEX `accounts_provider_providerAccountId_key`(`provider`, `providerAccountId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sessions` (
    `id` VARCHAR(191) NOT NULL,
    `sessionToken` VARCHAR(255) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `expires` DATETIME(3) NOT NULL,

    UNIQUE INDEX `sessions_sessionToken_key`(`sessionToken`),
    INDEX `sessions_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `verification_tokens` (
    `identifier` VARCHAR(191) NOT NULL,
    `token` VARCHAR(191) NOT NULL,
    `expires` DATETIME(3) NOT NULL,

    UNIQUE INDEX `verification_tokens_token_key`(`token`),
    UNIQUE INDEX `verification_tokens_identifier_token_key`(`identifier`, `token`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `streaming_providers` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(80) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `normalizedName` VARCHAR(120) NOT NULL,
    `tmdbMovieProviderId` INTEGER NULL,
    `tmdbTvProviderId` INTEGER NULL,
    `logoPath` VARCHAR(255) NULL,
    `websiteUrl` VARCHAR(500) NULL,
    `appScheme` VARCHAR(255) NULL,
    `isEnabled` BOOLEAN NOT NULL DEFAULT true,
    `integrationStatus` ENUM('PENDING', 'MATCHED', 'MANUAL', 'UNAVAILABLE') NOT NULL DEFAULT 'PENDING',
    `displayOrder` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `streaming_providers_slug_key`(`slug`),
    INDEX `streaming_providers_normalizedName_idx`(`normalizedName`),
    INDEX `streaming_providers_isEnabled_displayOrder_idx`(`isEnabled`, `displayOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `provider_aliases` (
    `id` VARCHAR(191) NOT NULL,
    `providerId` VARCHAR(191) NOT NULL,
    `alias` VARCHAR(120) NOT NULL,
    `normalizedAlias` VARCHAR(120) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `provider_aliases_normalizedAlias_idx`(`normalizedAlias`),
    UNIQUE INDEX `provider_aliases_providerId_normalizedAlias_key`(`providerId`, `normalizedAlias`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_streaming_providers` (
    `userId` VARCHAR(191) NOT NULL,
    `providerId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `user_streaming_providers_providerId_idx`(`providerId`),
    PRIMARY KEY (`userId`, `providerId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `favorites` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `tmdbId` INTEGER NOT NULL,
    `mediaType` ENUM('MOVIE', 'TV') NOT NULL,
    `titleSnapshot` VARCHAR(300) NOT NULL,
    `posterPathSnapshot` VARCHAR(255) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `favorites_userId_createdAt_idx`(`userId`, `createdAt`),
    UNIQUE INDEX `favorites_userId_tmdbId_mediaType_key`(`userId`, `tmdbId`, `mediaType`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `watchlist_items` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `tmdbId` INTEGER NOT NULL,
    `mediaType` ENUM('MOVIE', 'TV') NOT NULL,
    `titleSnapshot` VARCHAR(300) NOT NULL,
    `posterPathSnapshot` VARCHAR(255) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `watchlist_items_userId_createdAt_idx`(`userId`, `createdAt`),
    UNIQUE INDEX `watchlist_items_userId_tmdbId_mediaType_key`(`userId`, `tmdbId`, `mediaType`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `watched_items` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `tmdbId` INTEGER NOT NULL,
    `mediaType` ENUM('MOVIE', 'TV') NOT NULL,
    `titleSnapshot` VARCHAR(300) NOT NULL,
    `posterPathSnapshot` VARCHAR(255) NULL,
    `watchedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `watched_items_userId_watchedAt_idx`(`userId`, `watchedAt`),
    UNIQUE INDEX `watched_items_userId_tmdbId_mediaType_key`(`userId`, `tmdbId`, `mediaType`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `viewing_activities` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `tmdbId` INTEGER NOT NULL,
    `mediaType` ENUM('MOVIE', 'TV') NOT NULL,
    `action` ENUM('OPENED_DETAIL', 'OPENED_PROVIDER', 'MARKED_WATCHED', 'REMOVED_WATCHED', 'ADDED_FAVORITE', 'REMOVED_FAVORITE', 'ADDED_WATCHLIST', 'REMOVED_WATCHLIST') NOT NULL,
    `providerId` VARCHAR(191) NULL,
    `metadata` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `viewing_activities_userId_createdAt_idx`(`userId`, `createdAt`),
    INDEX `viewing_activities_tmdbId_mediaType_idx`(`tmdbId`, `mediaType`),
    INDEX `viewing_activities_providerId_idx`(`providerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `provider_deep_links` (
    `id` VARCHAR(191) NOT NULL,
    `tmdbId` INTEGER NOT NULL,
    `mediaType` ENUM('MOVIE', 'TV') NOT NULL,
    `providerId` VARCHAR(191) NOT NULL,
    `countryCode` VARCHAR(2) NOT NULL DEFAULT 'AR',
    `webUrl` VARCHAR(1000) NOT NULL,
    `appUrl` VARCHAR(1000) NULL,
    `source` VARCHAR(80) NOT NULL,
    `isVerified` BOOLEAN NOT NULL DEFAULT false,
    `verifiedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `provider_deep_links_providerId_countryCode_idx`(`providerId`, `countryCode`),
    UNIQUE INDEX `provider_deep_links_tmdbId_mediaType_providerId_countryCode_key`(`tmdbId`, `mediaType`, `providerId`, `countryCode`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `external_cache` (
    `id` VARCHAR(191) NOT NULL,
    `cacheKey` VARCHAR(255) NOT NULL,
    `namespace` VARCHAR(80) NOT NULL,
    `payload` JSON NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `external_cache_cacheKey_key`(`cacheKey`),
    INDEX `external_cache_expiresAt_idx`(`expiresAt`),
    INDEX `external_cache_namespace_expiresAt_idx`(`namespace`, `expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `accounts` ADD CONSTRAINT `accounts_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `provider_aliases` ADD CONSTRAINT `provider_aliases_providerId_fkey` FOREIGN KEY (`providerId`) REFERENCES `streaming_providers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_streaming_providers` ADD CONSTRAINT `user_streaming_providers_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_streaming_providers` ADD CONSTRAINT `user_streaming_providers_providerId_fkey` FOREIGN KEY (`providerId`) REFERENCES `streaming_providers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `favorites` ADD CONSTRAINT `favorites_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `watchlist_items` ADD CONSTRAINT `watchlist_items_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `watched_items` ADD CONSTRAINT `watched_items_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `viewing_activities` ADD CONSTRAINT `viewing_activities_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `viewing_activities` ADD CONSTRAINT `viewing_activities_providerId_fkey` FOREIGN KEY (`providerId`) REFERENCES `streaming_providers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `provider_deep_links` ADD CONSTRAINT `provider_deep_links_providerId_fkey` FOREIGN KEY (`providerId`) REFERENCES `streaming_providers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
