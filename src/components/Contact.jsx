import { Button, Flex, IconButton, Tooltip } from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import useContactLinks from "../hooks/useContactLinks";

// The home page's buttons: what to do next, then an icon per contact link
function Contact() {
  const contacts = useContactLinks();
  const resume = contacts.find(({ isResume }) => isResume);
  return (
    <Flex as="section" aria-label="Contact" direction="column" gap={5}>
      <Flex wrap="wrap" gap={3}>
        <Button as={RouterLink} to="/projects" colorScheme="teal" rightIcon={<FaArrowRight />}>
          View projects
        </Button>
        <Button as={RouterLink} to="/contact" variant="soft" bg="card">
          Contact me
        </Button>
        {resume && (
          <Button {...resume.linkProps} bg="card" leftIcon={<resume.Icon />}>
            {resume.title}
          </Button>
        )}
      </Flex>
      <Flex wrap="wrap" gap={2}>
        {contacts
          .filter((contact) => contact !== resume)
          .map(({ title, Icon, color: [light, dark], linkProps }, index) => (
            <Tooltip key={`${index}-${title}`} label={title} hasArrow>
              <IconButton
                {...linkProps}
                aria-label={title}
                icon={<Icon />}
                boxSize="2.75rem"
                fontSize="lg"
                borderRadius="xl"
                bg="card"
                color={light}
                _dark={{ color: dark ?? light }}
                transition="transform 0.2s ease, box-shadow 0.2s ease"
                _hover={{ transform: "translateY(-2px)", boxShadow: "md" }}
              />
            </Tooltip>
          ))}
      </Flex>
    </Flex>
  );
}

export default Contact;
