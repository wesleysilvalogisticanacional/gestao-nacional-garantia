import { getCurrentProfile } from "@/lib/auth";
export default async function ProtectedLayout({children}:{children:React.ReactNode}){await getCurrentProfile();return children}
