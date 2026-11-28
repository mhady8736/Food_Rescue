// Any URL that doesn't match a page shows the translated 404 above.
import { notFound } from "next/navigation";

export default function CatchAll() {
  notFound();
}
