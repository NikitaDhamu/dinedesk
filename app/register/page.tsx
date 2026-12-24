import Form from "@/components/Form";
export default function Page() { return <Form url="/api/register" button="Create account" fields={[["name", "text"], ["email", "email"], ["password", "password"]]} />; }
