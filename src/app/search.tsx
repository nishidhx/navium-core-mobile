import { Container } from "@/components/screen/container";
import { UserSearch } from "@/components/user/userSearch";

export default function SearchScreen() {
    return (
        <Container style={{ paddingTop: 58 }}>
            <UserSearch showHeader autoFocus />
        </Container>
    );
}
