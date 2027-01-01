import { useContext, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Badge,
  Box,
  Button,
  Checkbox,
  CheckboxGroup,
  FormControl,
  FormHelperText,
  FormLabel,
  Flex,
  GridItem,
  HStack,
  Icon,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  SimpleGrid,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { FaArrowDown, FaArrowUp, FaEye, FaEyeSlash, FaImage, FaPlus, FaSearch, FaTrash, FaUpload } from "react-icons/fa";
import { emptyValue, itemTitle, optionLabel, optionValue } from "./adminSchemas";
import { AdminContent } from "./adminContent";
import { VISIBLE } from "../data/siteContent";
import { scaleImage, resizeImage } from "./resizeImage";
import { saveImage } from "./adminStore";
import DraftButton from "./DraftButton";
import { API_URL } from "../config/apiUrl";
import useImageSrc from "../hooks/useImageSrc";
import { uploadedImageId } from "../utils/uploadedImage";

const focus = { focusBorderColor: "teal.400" };

const parseTags = (text) =>
  text
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

// Keeps the raw text locally so a trailing comma survives typing, but resyncs when the array changes from outside (reorder/delete).
function TagsInput({ value, onChange }) {
  const [text, setText] = useState(value.join(", "));
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    if (JSON.stringify(parseTags(text)) !== JSON.stringify(value)) setText(value.join(", "));
  }
  return (
    <Input
      {...focus}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(parseTags(e.target.value));
      }}
    />
  );
}
TagsInput.propTypes = { value: PropTypes.arrayOf(PropTypes.string).isRequired, onChange: PropTypes.func.isRequired };

// Value is a data URL (or "" for none). The browser crops/resizes the chosen file before it is stored.
function ImageInput({ value, onChange, options, label }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await resizeImage(file, options));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <HStack spacing={4} align="center">
      <Flex boxSize={options.size >= 256 ? 28 : 16} flexShrink={0} align="center" justify="center" overflow="hidden" borderRadius="xl" bg="var(--field-bg)">
        {value ? <Image src={value} alt={`${label} preview`} boxSize="100%" objectFit="cover" /> : <Icon as={FaImage} opacity={0.4} boxSize={6} />}
      </Flex>
      <Box>
        <HStack>
          <Button size="sm" leftIcon={<FaUpload />} variant="soft" isLoading={busy} onClick={() => inputRef.current.click()}>
            {value ? "Replace" : "Upload"}
          </Button>
          {value && (
            <Button size="sm" variant="ghost" colorScheme="red" leftIcon={<FaTrash />} onClick={() => onChange("")}>
              Remove
            </Button>
          )}
        </HStack>
        <input ref={inputRef} type="file" accept="image/*" hidden aria-label={`Choose ${label}`} onChange={pick} />
        {error && (
          <Text mt={2} fontSize="xs" color="red.400" role="alert">
            {error}
          </Text>
        )}
      </Box>
    </HStack>
  );
}
ImageInput.propTypes = { value: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired, options: PropTypes.shape({ size: PropTypes.number, mime: PropTypes.string }).isRequired, label: PropTypes.string.isRequired };

// What a card's picture is stored as: whatever the user types (a /public path or a URL), or "upload:{id}" once a file is
// uploaded. Each upload is its own Firestore document, so it must stay small (maxLength; the rules in firestore.rules
// enforce a limit too); the browser scales it down to fit a card.
const CARD_IMAGE = { maxWidth: 1000, mime: "image/webp", maxLength: 150_000 };

function CardImageInput({ value, onChange, label }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const preview = useImageSrc(uploadedImageId(value) ? value : "");

  const pick = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await saveImage(await scaleImage(file, CARD_IMAGE)));
    } catch (err) {
      setError(err.code === "permission-denied" ? "Not allowed: publish the latest firestore.rules (it adds the images collection)." : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <HStack>
        <Input {...focus} value={value} onChange={(e) => onChange(e.target.value)} />
        <Button size="md" flexShrink={0} leftIcon={<FaUpload />} variant="soft" isLoading={busy} onClick={() => inputRef.current.click()}>
          Upload
        </Button>
        <input ref={inputRef} type="file" accept="image/*" hidden aria-label={`Choose ${label}`} onChange={pick} />
      </HStack>
      {preview && <Image mt={2} src={preview} alt={`${label} preview`} maxH="7rem" borderRadius="md" />}
      {error && (
        <Text mt={2} fontSize="xs" color="red.400" role="alert">
          {error}
        </Text>
      )}
    </>
  );
}
CardImageInput.propTypes = { value: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired, label: PropTypes.string.isRequired };

// Checkboxes over items of another section (see `choices` in adminSchemas), grouped under their `group` heading.
// Hidden items are offered too (marked), so hiding one keeps its tick. Ticked values whose item was renamed or deleted
// are not shown, and are dropped on the next change.
function ChoicesInput({ options, value, onChange }) {
  const all = options(useContext(AdminContent));
  const known = new Set(all.map((option) => option.value));
  const checked = value.filter((v) => known.has(v));
  const groups = [];
  for (const option of all) {
    const last = groups.at(-1);
    if (last && last.name === option.group) last.options.push(option);
    else groups.push({ name: option.group, options: [option] });
  }

  return (
    <Box borderRadius="lg" bg="var(--field-bg)" p={3} maxH="20rem" overflowY="auto">
      <HStack justify="space-between" mb={2}>
        <Text fontSize="xs" opacity={0.7}>
          {checked.length} of {all.length} ticked
        </Text>
        <HStack spacing={1}>
          <Button size="xs" variant="ghost" onClick={() => onChange(all.map((option) => option.value))}>
            All
          </Button>
          <Button size="xs" variant="ghost" onClick={() => onChange([])}>
            None
          </Button>
        </HStack>
      </HStack>
      <CheckboxGroup colorScheme="teal" value={checked} onChange={onChange}>
        {groups.map(({ name, options: groupOptions }, i) => (
          <Box key={`${i}-${name}`} mb={2}>
            {name && (
              <Text fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="wide" opacity={0.6} mb={1}>
                {name}
              </Text>
            )}
            <SimpleGrid columns={{ base: 1, sm: 2 }} spacingX={4} spacingY={1}>
              {groupOptions.map((option) => (
                <Checkbox key={option.value} value={option.value} size="sm">
                  {option.label}
                  {option.hidden && (
                    <Text as="span" ml={1} fontSize="xs" opacity={0.6}>
                      (hidden)
                    </Text>
                  )}
                </Checkbox>
              ))}
            </SimpleGrid>
          </Box>
        ))}
      </CheckboxGroup>
    </Box>
  );
}
ChoicesInput.propTypes = { options: PropTypes.func.isRequired, value: PropTypes.arrayOf(PropTypes.string).isRequired, onChange: PropTypes.func.isRequired };

// `item` is the record this field belongs to, for fields whose requirement depends on its other fields
function Field({ field, value, onChange, item }) {
  const { type, label, hint, options, rows } = field;
  const required = field.required || field.requiredWhen?.(item);

  if (type === "list") return <ListField nested field={field} value={value ?? []} onChange={onChange} />;
  if (type === "boolean")
    return (
      <Checkbox colorScheme="teal" isChecked={!!value} onChange={(e) => onChange(e.target.checked)}>
        {label}
      </Checkbox>
    );

  let control;
  if (type === "textarea") control = <Textarea {...focus} rows={rows ?? 4} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
  else if (type === "select")
    control = (
      <Select {...focus} value={value ?? optionValue(options[0])} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => (
          <option key={optionValue(option)} value={optionValue(option)}>{optionLabel(option)}</option>
        ))}
      </Select>
    );
  else if (type === "image") control = <ImageInput value={value ?? ""} onChange={onChange} options={field.image} label={label} />;
  else if (type === "cardImage") control = <CardImageInput value={value ?? ""} onChange={onChange} label={label} />;
  else if (type === "tags") control = <TagsInput value={value ?? []} onChange={onChange} />;
  else if (type === "choices") control = <ChoicesInput options={options} value={value ?? []} onChange={onChange} />;
  else control = <Input {...focus} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;

  return (
    <FormControl isRequired={required}>
      <FormLabel fontSize="sm" fontWeight="600" mb={1}>
        {label}
      </FormLabel>
      {control}
      {field.draft && API_URL && <DraftButton project={item} onUse={onChange} />}
      {hint && <FormHelperText fontSize="xs">{hint}</FormHelperText>}
    </FormControl>
  );
}
Field.propTypes = {
  field: PropTypes.object.isRequired,
  value: PropTypes.any,
  onChange: PropTypes.func.isRequired,
  item: PropTypes.object.isRequired,
};

const WIDE_TYPES = ["textarea", "tags", "list", "boolean", "image", "choices"];

// With `defaults` (names of fields using their built-in value) and `onDefaultChange(field, checked)`, each field gets a "Use default" checkbox that disables it.
export function Fields({ fields, value, onChange, defaults, onDefaultChange }) {
  return (
    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
      {fields.map((field) => {
        const isDefault = !!defaults?.includes(field.name);
        return (
          <GridItem key={field.name} colSpan={{ base: 1, md: WIDE_TYPES.includes(field.type) ? 2 : 1 }}>
            {/* A native disabled fieldset disables every input and button inside it */}
            <Box as="fieldset" disabled={isDefault} minW={0} opacity={isDefault ? 0.5 : 1} pointerEvents={isDefault ? "none" : "auto"}>
              <Field field={field} item={value} value={value[field.name]} onChange={(next) => onChange({ ...value, [field.name]: next })} />
            </Box>
            {onDefaultChange && (
              <Checkbox size="sm" mt={2} colorScheme="teal" isChecked={isDefault} onChange={(e) => onDefaultChange(field, e.target.checked)}>
                Use default
              </Checkbox>
            )}
          </GridItem>
        );
      })}
    </SimpleGrid>
  );
}
Fields.propTypes = {
  fields: PropTypes.array.isRequired,
  value: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  defaults: PropTypes.arrayOf(PropTypes.string),
  onDefaultChange: PropTypes.func,
};

const SEARCH_FROM = 6; // a shorter list is quicker to scan than to search

// A list item's picture, beside its title
function Thumbnail({ src }) {
  const address = useImageSrc(src);
  return <Image src={address || undefined} alt="" loading="lazy" referrerPolicy="no-referrer" flexShrink={0} mr={3} w="3.5rem" aspectRatio="16 / 9" objectFit="cover" borderRadius="md" bg="blackAlpha.100" _dark={{ bg: "whiteAlpha.100" }} />;
}
Thumbnail.propTypes = { src: PropTypes.string.isRequired };

// `field` = { label, fields, max?, prepend?, itemTitle?, titleKey?, itemAction? }. Used for nested lists and, by SectionEditor, for a whole section.
// Every item has an eye toggle: a hidden item stays saved but the site leaves it out (see VISIBLE in data/siteContent).
export function ListField({ field, value, onChange, nested }) {
  const [open, setOpen] = useState([]);
  const [query, setQuery] = useState("");
  const titleOf = (item) => itemTitle(field, item) || "(untitled)";
  const { itemAction } = field;
  const search = query.trim().toLowerCase();
  const matches = (item) => !search || JSON.stringify(Object.values(item)).toLowerCase().includes(search);
  const found = value.filter(matches).length;

  const hidden = (item) => item[VISIBLE] === false;

  const replace = (next) => {
    setOpen([]); // open panels are positional, so collapse after anything that shifts positions
    onChange(next);
  };
  const move = (i, step) => {
    const j = i + step;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    replace(next);
  };
  const remove = (i) => {
    if (window.confirm(`Delete "${titleOf(value[i])}" for good?\n\nTo keep it but take it off the site, cancel and use the eye button to hide it.`)) replace(value.filter((_, k) => k !== i));
  };
  const toggleVisible = (i) => onChange(value.map((item, k) => (k === i ? { ...item, [VISIBLE]: hidden(item) } : item)));
  const add = () => {
    const item = emptyValue(field.fields);
    onChange(field.prepend ? [item, ...value] : [...value, item]);
    setOpen([field.prepend ? 0 : value.length]);
    setQuery("");
  };

  return (
    <Box p={nested ? "var(--nested-p)" : 0} borderRadius="xl" bg={nested ? "var(--nested-bg)" : undefined}>
      <HStack justify="space-between" mb={3}>
        <HStack>
          <Text fontWeight="700" fontSize={nested ? "sm" : "md"}>
            {field.label}
          </Text>
          <Badge borderRadius="full" px={2} colorScheme="teal" variant="subtle">
            {field.max ? `${value.length} of ${field.max}` : value.length}
          </Badge>
        </HStack>
        <Button size="sm" leftIcon={<FaPlus />} colorScheme="teal" variant={nested ? "soft" : "solid"} onClick={add} isDisabled={value.length >= field.max}>
          Add
        </Button>
      </HStack>

      {!nested && value.length >= SEARCH_FROM && (
        <InputGroup size="sm" mb={3}>
          <InputLeftElement pointerEvents="none">
            <Icon as={FaSearch} opacity={0.5} />
          </InputLeftElement>
          <Input {...focus} type="search" borderRadius="lg" aria-label={`Search ${field.label}`} placeholder={`Search ${value.length} ${field.label.toLowerCase()}`} value={query} onChange={(e) => setQuery(e.target.value)} />
        </InputGroup>
      )}
      {search && (
        <Text mb={3} fontSize="sm" opacity={0.7} role="status">
          {found ? `${found} of ${value.length} match` : "Nothing matches"}
        </Text>
      )}

      {value.length === 0 && (
        <Text fontSize="sm" opacity={0.6} textAlign="center" py={6} borderRadius="xl" bg="card">
          Nothing here yet — click Add to create the first one.
        </Text>
      )}

      <Accordion allowMultiple index={open} onChange={setOpen}>
        {value.map((item, i) => (
          <AccordionItem
            key={i}
            display={matches(item) ? undefined : "none"} // stays in the list: open panels are positional
            mb={3}
            border="none"
            layerStyle="card"
            overflow="hidden"
            transition="box-shadow 0.2s ease"
            _hover={{ boxShadow: "md" }}
          >
            {({ isExpanded }) => (
              <>
                <Flex direction={{ base: "column", sm: "row" }} align={{ base: "stretch", sm: "center" }}>
                  <AccordionButton flex={1} minW={0} py={3} _hover={{ bg: "transparent" }} borderRadius="xl">
                    <Badge borderRadius="full" mr={3} px={2} colorScheme="gray" variant="subtle">
                      {i + 1}
                    </Badge>
                    {item.imgURL && <Thumbnail src={item.imgURL} />}
                    <Text flex="1" textAlign="left" fontSize="sm" fontWeight="600" noOfLines={1} opacity={hidden(item) ? 0.5 : 1}>
                      {titleOf(item)}
                    </Text>
                    {hidden(item) && (
                      <Badge mr={2} colorScheme="orange" borderRadius="full" px={2}>
                        Hidden
                      </Badge>
                    )}
                    <AccordionIcon />
                  </AccordionButton>
                  <HStack spacing={1} justify="flex-end" flexShrink={0} px={2} pb={{ base: 2, sm: 0 }}>
                    {itemAction && (
                      <IconButton
                        aria-label={itemAction.label}
                        title={itemAction.label}
                        size="sm"
                        variant="ghost"
                        icon={<Icon as={itemAction.icon} />}
                        isDisabled={itemAction.isDisabled(item)}
                        onClick={() => itemAction.run(item)}
                      />
                    )}
                    <IconButton
                      aria-label={hidden(item) ? "Show on site" : "Hide from site"}
                      aria-pressed={hidden(item)}
                      title={hidden(item) ? "Hidden — click to show" : "Visible — click to hide"}
                      size="sm"
                      variant="ghost"
                      icon={hidden(item) ? <FaEyeSlash /> : <FaEye />}
                      onClick={() => toggleVisible(i)}
                    />
                    <IconButton aria-label="Move up" size="sm" variant="ghost" icon={<FaArrowUp />} isDisabled={i === 0 || !!search} onClick={() => move(i, -1)} />
                    <IconButton aria-label="Move down" size="sm" variant="ghost" icon={<FaArrowDown />} isDisabled={i === value.length - 1 || !!search} onClick={() => move(i, 1)} />
                    <IconButton aria-label="Delete" size="sm" colorScheme="red" variant="ghost" icon={<FaTrash />} onClick={() => remove(i)} />
                  </HStack>
                </Flex>
                {isExpanded && (
                  <AccordionPanel pt={3} pb={6}>
                    <Fields fields={field.fields} value={item} onChange={(next) => onChange(value.map((existing, k) => (k === i ? next : existing)))} />
                  </AccordionPanel>
                )}
              </>
            )}
          </AccordionItem>
        ))}
      </Accordion>
    </Box>
  );
}
ListField.propTypes = { field: PropTypes.object.isRequired, value: PropTypes.array.isRequired, onChange: PropTypes.func.isRequired, nested: PropTypes.bool };
