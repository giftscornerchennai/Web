import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";

export default function CatalogLoading() {
  return (
    <Container className="py-10">
      <LoadingState label="Loading catalogue…" />
    </Container>
  );
}
