import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Box, Button, Flex, IconButton, Menu, MenuButton, MenuItem, MenuList, Portal } from "@chakra-ui/react";
import { FaAlignLeft, FaCheck, FaCopy, FaDownload, FaEllipsisH, FaExclamationTriangle, FaMarkdown, FaShareAlt, FaThumbsDown, FaThumbsUp } from "react-icons/fa";
import { toHtml, toMarkdown, toPlainText, transcript } from "../utils/chatText";

// Both formats at once: Word and Gmail take the HTML (bold, links, bullets), a plain text box takes the text
function copyFormatted(text) {
  const formats = { "text/html": toHtml(text), "text/plain": toPlainText(text) };
  const blobs = Object.entries(formats).map(([type, data]) => [type, new Blob([data], { type })]);
  return navigator.clipboard.write([new ClipboardItem(Object.fromEntries(blobs))]);
}
const copyText = (text) => navigator.clipboard.writeText(text);

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// [result, run]: `result` says for 2 seconds how the last copy went
function useCopy() {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), 2000);
    return () => clearTimeout(timer);
  }, [result]);
  const run = async (copy, text) => {
    try {
      await copy(text);
      setResult({ label: "Copied", icon: <FaCheck /> });
    } catch {
      setResult({ label: "Couldn't copy", icon: <FaExclamationTriangle /> }); // blocked, or a page without https
    }
  };
  return [result, run];
}

function ActionMenu({ label, icon, items, placement, ...button }) {
  return (
    <Menu isLazy placement={placement}>
      {({ isOpen }) => (
        // Escape closes the menu only, not the chat around it
        <Box onKeyDown={(e) => isOpen && e.key === "Escape" && e.stopPropagation()}>
          <MenuButton as={IconButton} icon={icon} aria-label={label} title={label} variant="ghost" isRound {...button} />
          <Portal>
            <MenuList fontSize="sm" rootProps={{ zIndex: 1300 }}>
              {items.map(([name, itemIcon, onClick]) => (
                <MenuItem key={name} icon={itemIcon} onClick={onClick}>
                  {name}
                </MenuItem>
              ))}
            </MenuList>
          </Portal>
        </Box>
      )}
    </Menu>
  );
}
ActionMenu.propTypes = {
  label: PropTypes.string.isRequired,
  icon: PropTypes.element.isRequired,
  items: PropTypes.array.isRequired,
  placement: PropTypes.string,
};

// Under each answer; `text` is what it copies. `onRate(good)` is missing for one the visitor can't rate.
export function AnswerActions({ text, rating, onRate }) {
  const [result, copy] = useCopy();
  const items = [
    ["Copy as Markdown", <FaMarkdown key="icon" />, () => copy(copyText, toMarkdown(text))],
    ["Copy as plain text", <FaAlignLeft key="icon" />, () => copy(copyText, toPlainText(text))],
  ];
  if (navigator.share) {
    // Rejects when the visitor closes the share sheet
    items.push(["Share…", <FaShareAlt key="icon" />, () => navigator.share({ text: toPlainText(text) }).catch(() => {})]);
  }
  return (
    <Flex mt={-2} gap={1} opacity={0.8}>
      <Button size="xs" h={7} variant="ghost" fontWeight="500" leftIcon={result?.icon ?? <FaCopy />} onClick={() => copy(copyFormatted, text)}>
        {result?.label ?? "Copy"}
      </Button>
      <ActionMenu label="More ways to copy" icon={<FaEllipsisH />} items={items} placement="bottom-start" size="xs" h={7} minW={7} />
      {onRate &&
        [true, false].map((good) => (
          <IconButton
            key={good}
            icon={good ? <FaThumbsUp /> : <FaThumbsDown />}
            aria-label={good ? "Helpful" : "Not helpful"}
            title={good ? "Helpful" : "Not helpful"}
            aria-pressed={rating === good}
            color={rating === good ? "teal.400" : undefined}
            size="xs"
            h={7}
            minW={7}
            variant="ghost"
            isRound
            onClick={() => onRate(good)}
          />
        ))}
    </Flex>
  );
}
AnswerActions.propTypes = { text: PropTypes.string.isRequired, rating: PropTypes.bool, onRate: PropTypes.func };

// In the header, for the whole conversation
export function ChatExport({ messages, isDisabled }) {
  const [result, copy] = useCopy();
  const items = [
    ["Copy whole chat", <FaCopy key="icon" />, () => copy(copyFormatted, transcript(messages))],
    ["Copy whole chat as Markdown", <FaMarkdown key="icon" />, () => copy(copyText, toMarkdown(transcript(messages)))],
    ["Download as text (.txt)", <FaDownload key="icon" />, () => download("majid-ali-chat.txt", toPlainText(transcript(messages)))],
    ["Download as Markdown (.md)", <FaDownload key="icon" />, () => download("majid-ali-chat.md", toMarkdown(transcript(messages)))],
  ];
  return (
    <ActionMenu
      label={result?.label ?? "Copy or download chat"}
      icon={result?.icon ?? <FaDownload />}
      items={items}
      placement="bottom-end"
      size="sm"
      isDisabled={isDisabled}
    />
  );
}
ChatExport.propTypes = { messages: PropTypes.array.isRequired, isDisabled: PropTypes.bool };
