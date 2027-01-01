import { useState } from "react";
import PropTypes from "prop-types";
import { Button, Flex } from "@chakra-ui/react";
import { FaCheck, FaCopy, FaEnvelope, FaWhatsapp } from "react-icons/fa";
import useContent from "../hooks/useContent";

// Opens the visitor's own mail or WhatsApp with the message in it; the site sends nothing
export default function SendButtons({ text, subject = "From your portfolio" }) {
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
        <Button as="a" colorScheme="teal" leftIcon={<FaEnvelope />} href={`${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.replaceAll("\n", "\r\n"))}`}>
          Email
        </Button>
      )}
      {whatsapp && (
        <Button as="a" variant="soft" leftIcon={<FaWhatsapp />} href={`${whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">
          WhatsApp
        </Button>
      )}
      <Button variant="ghost" leftIcon={copied === text && text ? <FaCheck /> : <FaCopy />} onClick={copy} isDisabled={!text}>
        {copied === text && text ? "Copied" : "Copy"}
      </Button>
    </Flex>
  );
}
SendButtons.propTypes = { text: PropTypes.string.isRequired, subject: PropTypes.string };
