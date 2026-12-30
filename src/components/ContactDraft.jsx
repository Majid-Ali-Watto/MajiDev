import { Suspense, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Button, Flex, Modal, ModalBody, ModalCloseButton, ModalContent, ModalHeader, ModalOverlay, Skeleton, SkeletonText, Text, Textarea } from "@chakra-ui/react";
import { FaCheck, FaCopy, FaEnvelope, FaWhatsapp } from "react-icons/fa";
import useContent from "../hooks/useContent";

const SUBJECT = "From your portfolio";

// Opens the visitor's own mail or WhatsApp with the message in it; the site sends nothing
function SendButtons({ text }) {
  const contacts = useContent("contacts");
  const [copied, setCopied] = useState("");
  const address = (start) => contacts.find(({ href }) => href?.startsWith(start))?.href.split("?")[0];
  const [mail, whatsapp] = [address("mailto:"), address("https://wa.me/")];
  const copy = () => navigator.clipboard.writeText(text).then(
    () => setCopied(text),
    () => setCopied(""),
  );
  return (
    <Flex mt={4} gap={2} wrap="wrap">
      {mail && (
        <Button as="a" colorScheme="teal" leftIcon={<FaEnvelope />} href={`${mail}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(text.replaceAll("\n", "\r\n"))}`}>
          Email
        </Button>
      )}
      {whatsapp && (
        <Button as="a" variant="outline" leftIcon={<FaWhatsapp />} href={`${whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">
          WhatsApp
        </Button>
      )}
      <Button variant="ghost" leftIcon={copied === text && text ? <FaCheck /> : <FaCopy />} onClick={copy} isDisabled={!text}>
        {copied === text && text ? "Copied" : "Copy"}
      </Button>
    </Flex>
  );
}
SendButtons.propTypes = { text: PropTypes.string.isRequired };

// `draft` = the promise of the message the assistant is writing
export default function ContactDraft({ draft, onClose }) {
  const [text, setText] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    draft.then(
      (written) => current && setText(written),
      (err) => {
        if (!current) return;
        setText("");
        setError(`${err.message} You can still write the message yourself.`);
      },
    );
    return () => {
      current = false;
    };
  }, [draft]);

  return (
    <Modal isOpen onClose={onClose} isCentered size="lg" scrollBehavior="inside">
      <ModalOverlay backdropFilter="blur(4px)" />
      <ModalContent mx={4} borderRadius="2xl">
        <ModalHeader pb={1} fontSize="lg">Message Majid</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <Text fontSize="sm" textAlign="left" opacity={0.7} mb={4}>
            Written by AI from this chat. Check it, add your name, then send it from your own email or WhatsApp.
          </Text>
          {error && (
            <Text role="alert" fontSize="sm" textAlign="left" color="red.400" mb={3}>
              {error}
            </Text>
          )}
          {text === null ? (
            <SkeletonText noOfLines={6} spacing={3} skeletonHeight={3} aria-label="Writing the message" />
          ) : (
            <>
              <Textarea aria-label="Your message" dir="auto" rows={9} fontSize={{ base: "md", md: "sm" }} focusBorderColor="teal.400" value={text} onChange={(e) => setText(e.target.value)} />
              <Suspense fallback={<Skeleton mt={4} h={10} borderRadius="md" />}>
                <SendButtons text={text} />
              </Suspense>
            </>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
ContactDraft.propTypes = { draft: PropTypes.instanceOf(Promise).isRequired, onClose: PropTypes.func.isRequired };
