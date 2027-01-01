import { useState } from "react";
import { Box, Button, Flex, FormControl, FormLabel, Grid, Heading, HStack, Icon, Input, SimpleGrid, Text, Textarea } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { FaArrowRight, FaLocationDot } from "react-icons/fa6";
import SectionHeader from "../ui/SectionHeader";
import SendButtons from "../ui/SendButtons";
import useContactLinks from "../hooks/useContactLinks";
import { devLocation } from "../data/generic-data";
import { fadeInUp } from "../data/fadeInUpTransitionConfig";

// What the message is about: the button, and the email's subject
const TOPICS = [
  ["A project", "A project for you"],
  ["A job", "A job opportunity"],
  ["A question", "A question"],
];

function MessageForm() {
  const [subject, setSubject] = useState(TOPICS[0][1]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const text = [message.trim(), name.trim()].filter(Boolean).join("\n\n");

  return (
    <Box height="100%" p={[4, 6]} borderRadius="2xl" bg="card">
      <Heading as="h2" size="lg" lineHeight="1.2" textAlign="left">
        Let&apos;s build something together
      </Heading>
      <HStack spacing={2} mt={2} opacity={0.7}>
        <Icon as={FaLocationDot} aria-hidden />
        <Text fontSize="sm">{devLocation}</Text>
      </HStack>
      <Text mt={3} opacity={0.8}>
        Have a project in mind, a role to fill, or just a question? Write it here, then send it from your own email or WhatsApp.
      </Text>
      <Flex role="group" aria-label="What is it about?" wrap="wrap" gap={2} mt={5}>
        {TOPICS.map(([label, value]) => (
          <Button
            key={label}
            size="sm"
            borderRadius="full"
            colorScheme={subject === value ? "teal" : "gray"}
            aria-pressed={subject === value}
            onClick={() => setSubject(value)}
          >
            {label}
          </Button>
        ))}
      </Flex>
      <FormControl mt={5}>
        <FormLabel fontSize="sm">Your name</FormLabel>
        <Input autoComplete="name" focusBorderColor="teal.400" value={name} onChange={(e) => setName(e.target.value)} />
      </FormControl>
      <FormControl mt={4}>
        <FormLabel fontSize="sm">Message</FormLabel>
        <Textarea dir="auto" height="160px" resize="none" focusBorderColor="teal.400" value={message} onChange={(e) => setMessage(e.target.value)} />
      </FormControl>
      <SendButtons text={text} subject={subject} />
    </Box>
  );
}

// The /contact page; the intro on Home keeps the compact button row (components/Contact)
function ContactPage() {
  const contacts = useContactLinks();

  return (
    <Box id="contact">
      <SectionHeader heading="Contact" />

      <Grid templateColumns={{ base: "minmax(0, 1fr)", lg: "repeat(2, minmax(0, 1fr))" }} gap={[3, 4, 6]}>
        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
          <MessageForm />
        </motion.div>

        <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={[3, 4]}>
          {contacts.map(({ title, detail, Icon: ContactIcon, color: [light, dark], linkProps }, index) => (
            <motion.div key={`${index}-${title}`} initial="hidden" animate="visible" variants={fadeInUp}>
              <Flex
                {...linkProps}
                data-group // for _groupHover; role="group" would hide the link's name from screen readers
                w="100%"
                h="100%"
                align="center"
                gap={4}
                p={4}
                textAlign="left"
                borderRadius="2xl"
                bg="card"
                cursor="pointer"
                transition="box-shadow 0.2s ease"
                _hover={{ boxShadow: "lg" }}
                _focusVisible={{ outline: "2px solid", outlineColor: "teal.400", outlineOffset: "2px" }}
              >
                <Flex flexShrink={0} boxSize={12} align="center" justify="center" borderRadius="xl" bg="tile">
                  <Icon as={ContactIcon} boxSize={6} color={light} _dark={{ color: dark ?? light }} aria-hidden />
                </Flex>
                <Box minW={0} flex={1}>
                  <Text fontWeight="600">{title}</Text>
                  <Text fontSize="sm" opacity={0.7} noOfLines={2} overflowWrap="anywhere">
                    {detail}
                  </Text>
                </Box>
                <Icon
                  as={FaArrowRight}
                  flexShrink={0}
                  opacity={0.4}
                  transition="transform 0.2s ease, opacity 0.2s ease"
                  _groupHover={{ opacity: 1, transform: "translateX(3px)", color: "teal.400" }}
                />
              </Flex>
            </motion.div>
          ))}
        </SimpleGrid>
      </Grid>
    </Box>
  );
}

export default ContactPage;
