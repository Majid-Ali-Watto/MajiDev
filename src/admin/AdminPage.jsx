import { Fragment, useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Helmet } from "react-helmet-async";
import { multiFactor, onAuthStateChanged, signOut, TotpMultiFactorGenerator } from "firebase/auth";
import {
  Alert,
  AlertIcon,
  Avatar,
  Badge,
  Box,
  Button,
  Center,
  Container,
  Flex,
  Heading,
  HStack,
  Icon,
  Select,
  Skeleton,
  SkeletonCircle,
  Spinner,
  Stack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Tooltip,
  useColorModeValue,
} from "@chakra-ui/react";
import { FaCommentDots, FaDownload, FaExternalLinkAlt, FaSignOutAlt, FaUserShield } from "react-icons/fa";
import { auth } from "../config/firebaseApp";
import { sectionContent, siteContent, withDefaults, publicView } from "../data/siteContent";
import AdminLogin from "./AdminLogin";
import TotpSetup from "./TotpSetup";
import SectionEditor from "./SectionEditor";
import { missingItems, sections } from "./adminSchemas";
import { AdminContent } from "./adminContent";
import GitHubPublish from "./GitHubPublish";
import Backup from "./Backup";
import Questions from "./Questions";
import { loadAdminData, saveSection } from "./adminStore";
import { forgetContent } from "../hooks/useContent";

// Every tab, in order. `heading` starts a group in the sidebar
const HEADINGS = { about: "Pages", settings: "Site", questions: "Tools" };
const TABS = [...sections, { key: "questions", label: "Questions", icon: FaCommentDots }, { key: "backup", label: "Backup", icon: FaDownload }].map((tab) => ({ ...tab, heading: HEADINGS[tab.key] }));

// The open tab is kept in the address (#projects), so a refresh or a bookmark returns to it
const tabFromAddress = () => Math.max(0, TABS.findIndex(({ key }) => `#${key}` === window.location.hash));

function LoadingSkeleton() {
  return (
    <Stack spacing={6} aria-busy="true">
      <Flex align="center" gap={4}>
        <SkeletonCircle size="12" />
        <Stack flex="1">
          <Skeleton h="5" w="40%" />
          <Skeleton h="4" w="70%" />
        </Stack>
      </Flex>
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} h="14" borderRadius="xl" />
      ))}
    </Stack>
  );
}

function TopBar({ user, hasUnsaved }) {
  const leave = () => {
    if (!hasUnsaved || window.confirm("You have unsaved changes. Sign out and lose them?")) signOut(auth);
  };
  return (
    <Box as="header" position="sticky" top={0} zIndex={20} bg="chakra-body-bg">
      <Flex maxW="7xl" mx="auto" h="4rem" px={{ base: 4, md: 6 }} align="center" justify="space-between" gap={3}>
        <HStack spacing={3}>
          <Flex boxSize={9} align="center" justify="center" borderRadius="lg" color="white" bg="teal.500">
            <Icon as={FaUserShield} />
          </Flex>
          <Box lineHeight="1.2">
            <Heading as="h1" size="sm">
              Admin
            </Heading>
            <Text fontSize="xs" opacity={0.6}>
              Content manager
            </Text>
          </Box>
        </HStack>
        <HStack spacing={2}>
          <Button as="a" href="/" target="_blank" rel="noopener noreferrer" size="sm" variant="ghost" leftIcon={<FaExternalLinkAlt />} iconSpacing={{ base: 0, sm: 2 }}>
            <Box as="span" display={{ base: "none", sm: "inline" }}>
              View site
            </Box>
          </Button>
          <Tooltip label={user.email} hasArrow>
            <Avatar size="sm" name={user.email} bg="teal.500" color="white" />
          </Tooltip>
          <Button size="sm" leftIcon={<FaSignOutAlt />} onClick={leave} iconSpacing={{ base: 0, sm: 2 }}>
            <Box as="span" display={{ base: "none", sm: "inline" }}>
              Sign out
            </Box>
          </Button>
        </HStack>
      </Flex>
    </Box>
  );
}
TopBar.propTypes = { user: PropTypes.shape({ email: PropTypes.string }).isRequired, hasUnsaved: PropTypes.bool };

// Every signed-in admin screen: the top bar (with sign-out) over the page's content
function AdminShell({ user, hasUnsaved, children }) {
  return (
    <Box minH="100dvh">
      <TopBar user={user} hasUnsaved={hasUnsaved} />
      <Container maxW="7xl" py={{ base: 4, md: 8 }} px={{ base: 4, md: 6 }}>
        {children}
      </Container>
    </Box>
  );
}
AdminShell.propTypes = { user: PropTypes.object.isRequired, hasUnsaved: PropTypes.bool, children: PropTypes.node.isRequired };

const SESSION_MS = 12 * 60 * 60 * 1000; // as in firestore.rules and the backend

// Where this session stands with the authenticator app (TOTP second factor):
// "setup" = none added yet; "reauth" = added, but this session signed in without it (e.g. just after adding it) or too long ago;
// "ok" = signed in with its code. Firestore rules and the backend accept only "ok" sessions, so only those see the dashboard.
function useSecondFactor(user) {
  const [state, setState] = useState("checking");
  useEffect(() => {
    let current = true;
    setState("checking");
    const enrolled = multiFactor(user).enrolledFactors.some((factor) => factor.factorId === TotpMultiFactorGenerator.FACTOR_ID);
    if (!enrolled) {
      setState("setup");
      return;
    }
    user.getIdTokenResult().then(
      ({ signInSecondFactor, authTime }) => current && setState(signInSecondFactor === TotpMultiFactorGenerator.FACTOR_ID && Date.now() - Date.parse(authTime) < SESSION_MS ? "ok" : "reauth"),
      () => current && setState("reauth"),
    );
    return () => {
      current = false;
    };
  }, [user]);
  return state;
}

function SignedIn({ user }) {
  const secondFactor = useSecondFactor(user);
  if (secondFactor === "checking") {
    return (
      <Center minH="100dvh">
        <Spinner color="teal.400" />
      </Center>
    );
  }
  if (secondFactor === "ok") return <Dashboard user={user} />;
  return (
    <AdminShell user={user}>
      {secondFactor === "setup" ? (
        <TotpSetup user={user} />
      ) : (
        <Stack maxW="30rem" mx="auto" spacing={4} p={{ base: 5, md: 8 }} layerStyle="panel" textAlign="center">
          <Heading size="md">Sign in with your authenticator code</Heading>
          <Text fontSize="sm" opacity={0.75}>
            This session started without a code from your authenticator app, or more than 12 hours ago, so content can&apos;t be changed from it. Sign in again and enter the code.
          </Text>
          <Button colorScheme="teal" onClick={() => signOut(auth)}>
            Sign in again
          </Button>
        </Stack>
      )}
    </AdminShell>
  );
}
SignedIn.propTypes = { user: PropTypes.object.isRequired };

function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState(tabFromAddress);
  const [dirty, setDirty] = useState({}); // section key → has unsaved changes
  const hasUnsaved = Object.values(dirty).some(Boolean);
  const onDirtyChange = useCallback((key, isDirty) => setDirty((current) => ({ ...current, [key]: isDirty })), []);

  const openTab = (index) => {
    setTab(index);
    window.history.replaceState(window.history.state, "", `#${TABS[index].key}`);
  };

  // The browser asks before the page is closed or reloaded
  useEffect(() => {
    if (!hasUnsaved) return undefined;
    const ask = (e) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [hasUnsaved]);

  const selectedColor = useColorModeValue("teal.600", "teal.300");
  const hoverBg = useColorModeValue("blackAlpha.50", "whiteAlpha.100");
  // The open section's tab is one piece with its panel, like the site's header tab (ui/NavTab); `foot` is its curve into the panel
  const foot = { content: '""', position: "absolute", right: 0, boxSize: "12px" };
  const curve = (corner) => `radial-gradient(circle at ${corner}, transparent 11.5px, var(--chakra-colors-panel) 12px)`;
  const tabStyle = {
    position: "relative",
    justifyContent: "flex-start",
    gap: 3,
    px: 3,
    py: 2,
    w: "calc(100% - 1rem)",
    borderRadius: "xl",
    fontWeight: "500",
    whiteSpace: "nowrap",
    transition: "background 0.15s ease",
    _hover: { bg: hoverBg },
    _selected: {
      bg: "panel",
      color: selectedColor,
      fontWeight: "700",
      w: "100%",
      pr: 7,
      borderRightRadius: 0,
      _before: { ...foot, bottom: "100%", bg: curve("0 0") },
      _after: { ...foot, top: "100%", bg: curve("0 100%") },
    },
    _focusVisible: { boxShadow: "outline" },
  };

  useEffect(() => {
    loadAdminData().then(setData, (err) => setError(err.message));
  }, []);

  // Every section from the saved content: with hidden items for the "choices" fields (so hiding an item keeps its ticks),
  // and as the public site shows it (forSite) for publishing to GitHub
  const savedView =
    data &&
    Object.fromEntries(Object.keys(siteContent).map((key) => [key, sectionContent(key, key in data.stored ? { value: data.stored[key], builtIn: data.stored.builtIn[key] } : undefined)]));
  const siteView = savedView && publicView(savedView);

  // The editor's starting value: the stored section over its built-in defaults
  const savedOf = (section) => withDefaults(data.stored)[section.key];

  // How many built-in items the saved list doesn't have: the sidebar's "+2"
  const newIn = (section) => (section.kind === "list" && !data.stored.builtIn[section.key] ? missingItems(section, savedOf(section)).length : 0);

  // Fields of a single-record section that use their built-in value: not stored
  const defaultFieldsOf = (section) => {
    if (section.kind === "list") return [];
    const raw = data.stored[section.key] ?? {};
    return section.fields.map(({ name }) => name).filter((name) => !(name in raw));
  };

  const save = async (section, value, useBuiltIn) => {
    await saveSection(section.key, value, useBuiltIn, data.stored);
    forgetContent(section.key);
    setData((d) => {
      const builtIn = section.kind === "list" ? { ...d.stored.builtIn, [section.key]: useBuiltIn } : d.stored.builtIn;
      return { ...d, stored: { ...d.stored, [section.key]: value, builtIn } };
    });
  };

  return (
    <AdminShell user={user} hasUnsaved={hasUnsaved}>
      {error && (
        <Alert status="error" borderRadius="xl" mb={6}>
          <AlertIcon />
          Could not load content: {error}
        </Alert>
      )}
      {!data && !error && (
        <Box layerStyle="panel" p={{ base: 4, md: 8 }}>
          <LoadingSkeleton />
        </Box>
      )}
      {data && (
        <AdminContent.Provider value={savedView}>
        <Tabs index={tab} onChange={openTab} isLazy lazyBehavior="keepMounted" variant="unstyled" orientation="vertical" display="flex" flexDirection={{ base: "column", lg: "row" }} gap={{ base: 4, lg: 0 }}>
          <Select display={{ lg: "none" }} aria-label="Section" bg="panel" borderRadius="xl" focusBorderColor="teal.400" value={tab} onChange={(e) => openTab(Number(e.target.value))}>
            {TABS.map(({ key, label }, index) => (
              <option key={key} value={index}>
                {label}
                {dirty[key] ? " (unsaved)" : ""}
              </option>
            ))}
          </Select>
          <TabList
            display={{ base: "none", lg: "flex" }}
            flexDirection="column"
            gap={0.5}
            w="15rem"
            flexShrink={0}
            alignSelf="flex-start"
            position="sticky"
            top="5.5rem"
            maxH="calc(100dvh - 7rem)"
            overflowY="auto"
            pb={8} // the last tab stays clear of the panel's rounded corner
          >
            {TABS.map((item) => {
              const added = newIn(item);
              return (
                <Fragment key={item.key}>
                  {item.heading && (
                    <Text role="presentation" px={3} pt={2} pb={1} fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="wide" opacity={0.5}>
                      {item.heading}
                    </Text>
                  )}
                  <Tab {...tabStyle}>
                    <Icon as={item.icon} />
                    {item.label}
                    {dirty[item.key] ? (
                      <Badge ml="auto" colorScheme="orange" borderRadius="full" px={2} textTransform="none">
                        Unsaved
                      </Badge>
                    ) : (
                      added > 0 && (
                        <Badge ml="auto" colorScheme="teal" borderRadius="full" px={2} title={`${added} built-in not in your list`}>
                          +{added}
                        </Badge>
                      )
                    )}
                  </Tab>
                </Fragment>
              );
            })}
          </TabList>
          <TabPanels flex="1" minW={0} p={{ base: 4, md: 8 }} layerStyle="panel">
            {sections.map((section) => (
              <TabPanel key={section.key} p={0}>
                <SectionEditor
                  section={section}
                  saved={savedOf(section)}
                  isBuiltIn={!(section.key in data.stored)}
                  useBuiltIn={!!data.stored.builtIn?.[section.key]}
                  defaultFields={defaultFieldsOf(section)}
                  onSave={(value, useBuiltIn) => save(section, value, useBuiltIn)}
                  onDirtyChange={onDirtyChange}
                />
                {section.key === "github" && <GitHubPublish content={siteView} />}
              </TabPanel>
            ))}
            <TabPanel p={0}>
              <Questions />
            </TabPanel>
            <TabPanel p={0}>
              <Backup stored={data.stored} />
            </TabPanel>
          </TabPanels>
        </Tabs>
        </AdminContent.Provider>
      )}
    </AdminShell>
  );
}
Dashboard.propTypes = { user: PropTypes.shape({ email: PropTypes.string }).isRequired };

export default function AdminPage() {
  const [user, setUser] = useState(undefined); // undefined = auth state not known yet

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  return (
    <>
      <Helmet>
        <title>Admin</title>
        <meta name="robots" content="noindex, nofollow, noarchive" />
      </Helmet>
      {user === undefined ? (
        <Center minH="100dvh">
          <Spinner color="teal.400" />
        </Center>
      ) : user ? (
        <SignedIn user={user} />
      ) : (
        <AdminLogin />
      )}
    </>
  );
}
