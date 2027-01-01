import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Alert, AlertDescription, AlertIcon, Badge, Box, Button, Checkbox, Flex, Heading, HStack, Icon, Stack, Text, useToast } from "@chakra-ui/react";
import { FaCheckCircle, FaCopy, FaPlus, FaSave, FaUndo } from "react-icons/fa";
import CoverImages from "./CoverImages";
import { Fields, ListField } from "./Fields";
import { addMissing, findError, itemTitle, missingItems } from "./adminSchemas";
import { siteContent } from "../data/siteContent";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export default function SectionEditor({ section, saved, isBuiltIn, useBuiltIn: savedUseBuiltIn, defaultFields: savedDefaults, onSave, onDirtyChange }) {
  const [value, setValue] = useState(saved);
  const [useBuiltIn, setUseBuiltIn] = useState(savedUseBuiltIn);
  const [defaults, setDefaults] = useState(savedDefaults);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const dirty = !same(value, saved) || useBuiltIn !== savedUseBuiltIn || !same([...defaults].sort(), [...savedDefaults].sort());
  const isList = section.kind === "list";
  const missing = isList && !useBuiltIn ? missingItems(section, value) : [];
  const names = (items) => items.map((item) => itemTitle(section, item) || "(untitled)").join(", ");

  useEffect(() => onDirtyChange(section.key, dirty), [section.key, dirty, onDirtyChange]);

  // Ticking "Use default" shows the built-in value. Your own one is kept in this browser, also after saving, and unticking
  // brings it back (or leaves the built-in one there to edit).
  const toggleDefault = (field, checked) => {
    const key = `admin-own:${section.key}.${field.name}`;
    const builtIn = siteContent[section.key][field.name];
    let next = value[field.name];
    try {
      if (!checked) next = JSON.parse(localStorage.getItem(key)) ?? next;
      else if (next && !same(next, builtIn)) {
        localStorage.setItem(key, JSON.stringify(next));
        toast({ title: "Your own version is kept in this browser", description: 'Untick "Use default" to bring it back.', status: "info", isClosable: true });
      }
    } catch {
      /* storage full or unavailable: Discard still brings the saved one back */
    }
    setDefaults(checked ? [...defaults, field.name] : defaults.filter((name) => name !== field.name));
    setValue({ ...value, [field.name]: checked ? builtIn : next });
  };

  // Replaces the list in the editor only; Save publishes it, Discard brings the saved one back
  const loadBuiltIn = () => {
    const builtIn = siteContent[section.key];
    const lost = value.filter((item) => !builtIn.some((other) => itemTitle(section, other) === itemTitle(section, item)));
    if (lost.length && !window.confirm(`These are only in your list, and replacing it removes them:\n\n${names(lost)}\n\nReplace it anyway?`)) return;
    setValue(builtIn);
    setUseBuiltIn(false);
  };

  const save = async () => {
    const error = isList
      ? !useBuiltIn && value.map((item, i) => findError(section.fields, item, `${section.label} #${i + 1} → `)).find(Boolean)
      : findError(section.fields.filter(({ name }) => !defaults.includes(name)), value);
    if (error) return toast({ title: error, status: "warning", isClosable: true });
    setSaving(true);
    try {
      await onSave(isList ? value : Object.fromEntries(Object.entries(value).filter(([name]) => !defaults.includes(name))), useBuiltIn);
      toast({ title: `${section.label} saved`, description: "Live on the next page load.", status: "success" });
    } catch (err) {
      toast({ title: "Save failed", description: err.code === "permission-denied" ? "Not allowed. A sign-in lasts 12 hours: copy your changes, then sign out and in again. If that doesn't help, check firestore.rules." : err.message, status: "error", isClosable: true });
    } finally {
      setSaving(false);
    }
  };

  const saveOnShortcut = (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "s") return;
    e.preventDefault();
    if (dirty && !saving) save();
  };

  return (
    <Stack spacing={6} onKeyDown={saveOnShortcut}>
      <Flex align="center" gap={4}>
        <Flex boxSize={12} flexShrink={0} align="center" justify="center" borderRadius="xl" color="white" bg="teal.500" fontSize="xl">
          <Icon as={section.icon} />
        </Flex>
        <Box minW={0}>
          <HStack>
            <Heading as="h2" size="md">
              {section.label}
            </Heading>
            {isBuiltIn && (
              <Badge colorScheme="orange" borderRadius="full" px={2}>
                Built-in
              </Badge>
            )}
          </HStack>
          <Text fontSize="sm" opacity={0.7} textAlign="left">
            {section.description}
          </Text>
        </Box>
      </Flex>

      {isBuiltIn && (
        <Alert status="info" borderRadius="xl">
          <AlertIcon />
          <AlertDescription fontSize="sm">You&apos;re looking at the built-in content. The first save publishes it to Firestore, and the site uses that from then on.</AlertDescription>
        </Alert>
      )}

      {isList ? (
        <>
          {missing.length > 0 && (
            <Flex align="center" justify="space-between" gap={3} wrap="wrap" p={4} borderRadius="xl" bg="tint">
              <Box flex="1 1 16rem" minW={0}>
                <Text fontWeight="600">{missing.length} built-in {missing.length === 1 ? "item isn't" : "items aren't"} in your list</Text>
                <Text fontSize="xs" opacity={0.7}>
                  {names(missing)}. Adding keeps everything you have.
                </Text>
              </Box>
              <Button size="sm" colorScheme="teal" leftIcon={<FaPlus />} onClick={() => setValue(addMissing(section, value))}>
                Add {missing.length === 1 ? "it" : `all ${missing.length}`}
              </Button>
            </Flex>
          )}
          <Box p={4} layerStyle="card">
            <Checkbox colorScheme="teal" isChecked={useBuiltIn} onChange={(e) => setUseBuiltIn(e.target.checked)}>
              Show default data
            </Checkbox>
            <Text mt={1} ml={6} fontSize="xs" opacity={0.7} textAlign="left">
              The site shows the built-in {section.label.toLowerCase()} and ignores the list below. What you saved is kept and comes back when you untick this.
            </Text>
            {!same(value, siteContent[section.key]) && (
              <Box mt={3} ml={6}>
                <Button size="xs" maxW="100%" h="auto" minH={6} py={1} whiteSpace="normal" textAlign="left" leftIcon={<FaCopy />} onClick={loadBuiltIn}>
                  Replace the list with the built-in {section.label.toLowerCase()}
                </Button>
                <Text mt={1} fontSize="xs" opacity={0.7}>
                  Swaps your whole list, with your edits, for the one in the code. Nothing changes on the site until you save.
                </Text>
              </Box>
            )}
          </Box>
          {/* A native disabled fieldset disables every input and button inside it */}
          <Box as="fieldset" disabled={useBuiltIn} minW={0} opacity={useBuiltIn ? 0.5 : 1} pointerEvents={useBuiltIn ? "none" : "auto"}>
            <CoverImages section={section} items={value} onChange={setValue} />
            <ListField field={section} value={value} onChange={setValue} />
          </Box>
        </>
      ) : (
        <Fields fields={section.fields} value={value} onChange={setValue} defaults={defaults} onDefaultChange={toggleDefault} />
      )}

      <Flex
        position="sticky"
        bottom={4}
        zIndex={1}
        align="center"
        gap={3}
        wrap="wrap"
        p={3}
        pr={{ base: 3, md: 16 }}
        layerStyle="card"
        boxShadow="lg"
        _dark={{ boxShadow: "dark-lg" }}
      >
        <Button colorScheme="teal" leftIcon={<FaSave />} title="Ctrl+S" onClick={save} isLoading={saving} isDisabled={!dirty && !isBuiltIn}>
          Save {section.label}
        </Button>
        <Button variant="ghost" leftIcon={<FaUndo />} onClick={() => { setValue(saved); setUseBuiltIn(savedUseBuiltIn); setDefaults(savedDefaults); }} isDisabled={!dirty || saving}>
          Discard
        </Button>
        <HStack ml="auto" fontSize="sm" color={dirty ? "orange.400" : "green.400"}>
          <Icon as={FaCheckCircle} display={dirty ? "none" : "inline"} />
          <Text fontSize="sm">{dirty ? "Unsaved changes" : isBuiltIn ? "Not published yet" : "All changes saved"}</Text>
        </HStack>
      </Flex>
    </Stack>
  );
}
SectionEditor.propTypes = {
  section: PropTypes.object.isRequired,
  saved: PropTypes.oneOfType([PropTypes.array, PropTypes.object]).isRequired,
  isBuiltIn: PropTypes.bool,
  useBuiltIn: PropTypes.bool.isRequired,
  defaultFields: PropTypes.arrayOf(PropTypes.string).isRequired,
  onSave: PropTypes.func.isRequired,
  onDirtyChange: PropTypes.func.isRequired, // (section key, whether it has unsaved changes)
};
