-- Flexible social media links (admin can add/remove any platform) and extra site-verification codes.
ALTER TABLE "Setting"
  ADD COLUMN "socialLinks" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN "bingVerification" TEXT,
  ADD COLUMN "facebookDomainVerification" TEXT,
  ADD COLUMN "pinterestVerification" TEXT,
  ADD COLUMN "whatsappGreeting" TEXT;

-- Carry over links already saved in the old fixed fields.
UPDATE "Setting" SET "socialLinks" = COALESCE((
  SELECT jsonb_agg(jsonb_build_object('platform', v.p, 'url', v.u) ORDER BY v.o)
  FROM (VALUES (1, 'instagram', "instagramUrl"), (2, 'facebook', "facebookUrl"), (3, 'tiktok', "tiktokUrl"), (4, 'youtube', "youtubeUrl")) AS v(o, p, u)
  WHERE v.u IS NOT NULL AND v.u <> ''
), '[]'::jsonb);
