import { useState } from "react";
import PropTypes from "prop-types";
import { Alert, AlertIcon, Box, Button, Heading, Stack, Text } from "@chakra-ui/react";
import { FaDownload } from "react-icons/fa";
import { loadBackup } from "./adminStore";

function download(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Downloads the saved content as one file. `stored` = every section as loadAdminData returned it
export default function Backup({ stored }) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setIsLoading(true);
    setError("");
    try {
      const backup = await loadBackup(stored);
      download(`majidev-backup-${backup.createdAt.slice(0, 10)}.json`, backup);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Stack spacing={5} align="flex-start">
      <Box>
        <Heading size="md">Backup</Heading>
        <Text fontSize="sm" textAlign="left" opacity={0.7} mt={1}>
          One file with all saved content and uploaded images. It includes hidden items, so keep it private. Visitors&apos; questions are not included.
        </Text>
      </Box>
      <Button size="sm" colorScheme="teal" leftIcon={<FaDownload />} isLoading={isLoading} onClick={save}>
        Download backup
      </Button>
      {error && (
        <Alert status="error" borderRadius="lg" fontSize="sm">
          <AlertIcon />
          {error}
        </Alert>
      )}
    </Stack>
  );
}
Backup.propTypes = { stored: PropTypes.object.isRequired };
