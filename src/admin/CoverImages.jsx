import { useState } from "react";
import PropTypes from "prop-types";
import { Box, Button, Flex, HStack, Image, SimpleGrid, Text } from "@chakra-ui/react";
import { FaCheck, FaImages } from "react-icons/fa";
import { siteContent } from "../data/siteContent";
import { uploadedImageRef } from "../utils/uploadedImage";
import { saveImage } from "./adminStore";

// "/covers/mssql-mcp.webp" → "cover-mssql-mcp", the id it is stored under
const coverId = (path) => `cover-${path.match(/([\w-]+)\.webp$/)[1]}`;
const isUsed = ({ path, item }) => item.imgURL === uploadedImageRef(coverId(path));

async function readDataUrl(path) {
  const res = await fetch(path);
  const blob = await res.blob();
  if (!res.ok || !blob.type.startsWith("image/")) throw new Error(`Couldn't load ${path}.`);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

// Offers the covers in public/covers, which the built-in items name as their imgURL, for the items in the editor. "Use" stores
// the picture like an upload, so it also shows on a site version deployed before the file existed; Save publishes it.
export default function CoverImages({ section, items, onChange }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const offers = siteContent[section.key].flatMap(({ title, imgURL }) => {
    const item = imgURL?.startsWith("/covers/") && items.find((entry) => entry.title?.trim() === title);
    return item ? [{ title, path: imgURL, item }] : [];
  });
  const unused = offers.filter((offer) => !isUsed(offer));
  if (!offers.length) return null;

  const use = async (chosen, key) => {
    setBusy(key);
    setError("");
    try {
      const refs = new Map(await Promise.all(chosen.map(async ({ path, title }) => [title, await saveImage(await readDataUrl(path), coverId(path))])));
      onChange((list) => list.map((entry) => (refs.has(entry.title?.trim()) ? { ...entry, imgURL: refs.get(entry.title.trim()) } : entry)));
    } catch (err) {
      setError(err.code === "permission-denied" ? "Not allowed. Sign out and in again, then retry." : err.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <Box p={4} mb={6} layerStyle="card">
      <Flex justify="space-between" align="center" gap={3} wrap="wrap">
        <Box>
          <Text fontWeight="600">Cover images</Text>
          <Text fontSize="xs" opacity={0.7}>
            Ready-made pictures. Use the ones you like, then press Save {section.label}.
          </Text>
        </Box>
        {unused.length ? (
          <Button size="sm" colorScheme="teal" leftIcon={<FaImages />} onClick={() => use(unused, "all")} isLoading={busy === "all"} isDisabled={!!busy}>
            Use all ({unused.length})
          </Button>
        ) : (
          <Button size="sm" variant="ghost" leftIcon={<FaCheck />} aria-expanded={open} onClick={() => setOpen(!open)}>
            All in use · {open ? "Hide" : "Show"}
          </Button>
        )}
      </Flex>
      {error && (
        <Text mt={2} fontSize="xs" color="red.400" role="alert">
          {error}
        </Text>
      )}
      <SimpleGrid display={unused.length || open ? "grid" : "none"} columns={{ base: 1, sm: 2, lg: 4 }} spacing={3} mt={4}>
        {offers.map((offer) => (
          <Box key={offer.path} borderRadius="lg" overflow="hidden" bg="tile">
            <Image src={offer.path} alt={`Cover for ${offer.title}`} aspectRatio="16 / 9" width="100%" objectFit="cover" loading="lazy" />
            <HStack justify="space-between" p={2}>
              <Text fontSize="xs" noOfLines={1}>
                {offer.title}
              </Text>
              {isUsed(offer) ? (
                <Button size="xs" variant="ghost" colorScheme="teal" leftIcon={<FaCheck />} flexShrink={0} isDisabled>
                  In use
                </Button>
              ) : (
                <Button size="xs" variant="soft" flexShrink={0} onClick={() => use([offer], offer.path)} isLoading={busy === offer.path} isDisabled={!!busy} aria-label={`Use the cover for ${offer.title}`}>
                  Use
                </Button>
              )}
            </HStack>
          </Box>
        ))}
      </SimpleGrid>
    </Box>
  );
}

CoverImages.propTypes = { section: PropTypes.object.isRequired, items: PropTypes.arrayOf(PropTypes.object).isRequired, onChange: PropTypes.func.isRequired };
