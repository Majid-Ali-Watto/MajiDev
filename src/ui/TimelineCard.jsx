import { Card } from "@chakra-ui/react";
import PropTypes from "prop-types";

export default function TimelineCard({ children }) {
  return (
    <Card
      minW={0}
      variant="filled"
      bg="card"
      borderRadius="2xl"
      p={[4, 6]}
      pb={[1, 2]}
      transition="box-shadow 0.3s ease"
      _hover={{ boxShadow: "lg" }}
    >
      {children}
    </Card>
  );
}

TimelineCard.propTypes = { children: PropTypes.node };
