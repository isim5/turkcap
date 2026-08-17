-- CreateTable
CREATE TABLE "User" (
    "googleId" TEXT NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("googleId")
);

-- CreateTable
CREATE TABLE "EmailSubmission" (
    "email" TEXT NOT NULL,

    CONSTRAINT "EmailSubmission_pkey" PRIMARY KEY ("email")
);

-- CreateTable
CREATE TABLE "SurveyResponse" (
    "userGoogleId" TEXT NOT NULL,
    "answers" JSONB NOT NULL,

    CONSTRAINT "SurveyResponse_pkey" PRIMARY KEY ("userGoogleId")
);

-- AddForeignKey
ALTER TABLE "SurveyResponse" ADD CONSTRAINT "SurveyResponse_userGoogleId_fkey" FOREIGN KEY ("userGoogleId") REFERENCES "User"("googleId") ON DELETE CASCADE ON UPDATE CASCADE;
