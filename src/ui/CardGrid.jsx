import { Children } from "react";
import { Grid, GridItem } from "@chakra-ui/react";
import { motion } from "framer-motion";
import PropTypes from "prop-types";
import { fadeInUp } from "../data/fadeInUpTransitionConfig";

// Cards in rows of up to three on large screens (two on medium, one on small). When the last row, or the only one, holds
// two cards, they share its full width: the row is six columns, so a card takes two of them, or three.
function CardGrid({ children }) {
  const cards = Children.toArray(children);
  const pairStart = cards.length % 3 === 2 ? cards.length - 2 : cards.length;
  return (
    <Grid
      templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(6, 1fr)" }}
      gap={[3, 4, 6]}
    >
      {cards.map((card, index) => (
        <GridItem key={card.key} minW={0} colSpan={{ base: 1, lg: index >= pairStart ? 3 : 2 }}>
          <motion.div initial="hidden" whileInView="visible" variants={fadeInUp} viewport={{ once: true }} style={{ height: "100%" }}>
            {card}
          </motion.div>
        </GridItem>
      ))}
    </Grid>
  );
}

CardGrid.propTypes = { children: PropTypes.node };

export default CardGrid;
