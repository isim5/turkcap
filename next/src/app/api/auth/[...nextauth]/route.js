// app/api/auth/[...nextauth]/route.js
import { handlers } from "@/auth" // Ana dizindeki auth.js'den çekiyoruz

export const { GET, POST } = handlers