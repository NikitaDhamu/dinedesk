import Form from "@/components/Form";
export default function Page() { return <Form url="/api/reservations" button="Book table" fields={[["date", "date"], ["slot", "text"], ["guests", "number"]]} />; }
