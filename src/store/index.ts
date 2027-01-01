import { Store } from "@tanstack/react-store";
import type { user as userTable } from "@/db/schema";

export const store = new Store<
  | Pick<
      typeof userTable.$inferSelect,
      | "firstName"
      | "lastName"
      | "email"
      | "id"
      | "dodoCustomerId"
      | "subscribedTill"
      | "createdAt"
    >
  | undefined
>(undefined);
