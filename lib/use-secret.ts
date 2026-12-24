"use client"

import { usePathname } from "next/navigation"
import { SECRET } from "./secret"

export const useSecret = () => usePathname().startsWith(SECRET)
