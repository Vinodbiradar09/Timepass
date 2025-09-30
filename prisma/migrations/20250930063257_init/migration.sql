/*
  Warnings:

  - A unique constraint covering the columns `[id,userID]` on the table `Comment` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Comment_id_userID_key" ON "public"."Comment"("id", "userID");
