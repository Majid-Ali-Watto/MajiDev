import { Accordion, AccordionButton, AccordionIcon, AccordionItem, AccordionPanel, Box, Text } from "@chakra-ui/react";
import PropTypes from "prop-types";

export default function MyAccordion({ title, about, defaultOpen = false, children }) {
  return (
    <Accordion allowMultiple defaultIndex={defaultOpen ? [0] : []} width="100%">
      <AccordionItem border="none">
        <AccordionButton px={0} py={4} gap={4} alignItems="flex-start" _hover={{ bg: "transparent", color: "teal.500", _dark: { color: "teal.300" } }}>
          <Box flex={1} minW={0} textAlign="left">
            <Text fontWeight="600">{title}</Text>
            {about && (
              <Text mt={1} fontSize="sm" maxW="90ch" color="chakra-body-text" opacity={0.75}>
                {about}
              </Text>
            )}
          </Box>
          <AccordionIcon mt={0.5} />
        </AccordionButton>
        <AccordionPanel px={0} pt={0} pb={4}>
          {children}
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}

MyAccordion.propTypes = {
  children: PropTypes.node,
  title: PropTypes.string,
  about: PropTypes.string,
  defaultOpen: PropTypes.bool,
};
