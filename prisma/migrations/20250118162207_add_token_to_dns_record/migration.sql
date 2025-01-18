-- CreateTable
CREATE TABLE "Api" (
    "id" SERIAL NOT NULL,

    CONSTRAINT "Api_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "links" (
    "id" SERIAL NOT NULL,

    CONSTRAINT "links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DnsRecord" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dns" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "token" TEXT NOT NULL,

    CONSTRAINT "DnsRecord_pkey" PRIMARY KEY ("id")
);
