import { Box, Button, Flex, Heading, Image, Link, SimpleGrid, Tag, Text } from "@chakra-ui/react";
import { FaArrowLeft, FaArrowRight, FaExternalLinkAlt, FaFlagCheckered, FaGithub } from "react-icons/fa";
import { Navigate, Link as RouterLink, useParams } from "react-router-dom";
import PropTypes from "prop-types";
import useContent from "../hooks/useContent";
import useImageSrc from "../hooks/useImageSrc";
import CtaBanner from "../ui/CtaBanner";
import Helmet_SEO from "../ui/Helmet";
import { projectPath } from "../utils/projectPath";

// A picture that opens in full size
function Picture({ src, alt, ...props }) {
  const address = useImageSrc(src);
  if (!address) return null;
  return (
    <Link href={address} isExternal display="block" aria-label={`${alt}: full size`}>
      <Image src={address} alt={alt} w="100%" referrerPolicy="no-referrer" {...props} />
    </Link>
  );
}
Picture.propTypes = { src: PropTypes.string, alt: PropTypes.string.isRequired };

function TextCard({ title, children, as = "h3" }) {
  return (
    <Box layerStyle="card" borderRadius="2xl" p={[4, 6]} h="100%">
      <Heading as={as} size="sm" mb={2}>
        {title}
      </Heading>
      <Text lineHeight="1.7" opacity={0.85}>
        {children}
      </Text>
    </Box>
  );
}
TextCard.propTypes = { title: PropTypes.string.isRequired, children: PropTypes.node, as: PropTypes.string };

function Part({ heading, children }) {
  return (
    <Box as="section" mt={[8, 10]}>
      <Heading as="h2" size="md" mb={4}>
        {heading}
      </Heading>
      {children}
    </Box>
  );
}
Part.propTypes = { heading: PropTypes.string.isRequired, children: PropTypes.node };

// One project's page: the problem, what was built, the decisions behind it and pictures of it
export default function ProjectDetails() {
  const { slug } = useParams();
  const detailed = useContent("projects").filter(projectPath);
  const index = detailed.findIndex((item) => projectPath(item) === `/projects/${slug}`);
  if (index === -1) return <Navigate to="/projects" replace />;

  const { title, description, stack = [], imgURL, link, gLink, problem, solution, highlights = [], shots = [], status } = detailed[index];
  const next = detailed[(index + 1) % detailed.length];

  return (
    <Box as="article">
      <Helmet_SEO heading={title} description={description} />
      <Button as={RouterLink} to="/projects" variant="link" colorScheme="teal" size="sm" mb={5} leftIcon={<FaArrowLeft />}>
        All projects
      </Button>

      <Flex direction={{ base: "column", lg: "row" }} gap={[6, 8]} align="center">
        <Box flex={1} minW={0} w="100%">
          <Heading as="h1" size="xl" lineHeight="1.2">
            {title}
          </Heading>
          <Text mt={4} fontSize={{ base: "md", xl: "lg" }} lineHeight="1.7">
            {description}
          </Text>
          <Flex wrap="wrap" mt={4} gap={1.5}>
            {stack.map((item) => (
              <Tag key={item} borderRadius="full">
                {item}
              </Tag>
            ))}
          </Flex>
          <Flex mt={6} gap={3} wrap="wrap">
            {link && (
              <Button as="a" href={link} target="_blank" rel="noopener noreferrer" colorScheme="teal" rightIcon={<FaExternalLinkAlt size="0.7em" />}>
                Live preview
              </Button>
            )}
            {gLink && (
              <Button as="a" href={gLink} target="_blank" rel="noopener noreferrer" {...(link ? { bg: "card" } : { colorScheme: "teal" })} leftIcon={<FaGithub />}>
                View on GitHub
              </Button>
            )}
          </Flex>
        </Box>
        {imgURL && (
          <Box flex={1} minW={0} w="100%">
            <Picture src={imgURL} alt={title} aspectRatio="16 / 9" objectFit="cover" borderRadius="2xl" />
          </Box>
        )}
      </Flex>

      <SimpleGrid columns={{ base: 1, lg: solution ? 2 : 1 }} spacing={[3, 4, 6]} mt={[6, 8]}>
        <TextCard as="h2" title="The problem">
          {problem}
        </TextCard>
        {solution && (
          <TextCard as="h2" title="What I built">
            {solution}
          </TextCard>
        )}
      </SimpleGrid>

      {highlights.length > 0 && (
        <Part heading="Key decisions">
          <SimpleGrid columns={{ base: 1, md: 2, lg: highlights.length % 3 ? 2 : 3 }} spacing={[3, 4, 6]}>
            {highlights.map((item) => (
              <TextCard key={item.title} title={item.title}>
                {item.text}
              </TextCard>
            ))}
          </SimpleGrid>
        </Part>
      )}

      {shots.length > 0 && (
        <Part heading="Screenshots">
          <SimpleGrid columns={{ base: 1, md: Math.min(shots.length, 3) }} spacing={[3, 4, 6]} alignItems="start">
            {shots.map(({ imgURL: shot, caption }) => (
              <Box as="figure" key={shot} m={0}>
                <Picture src={shot} alt={caption || `${title} screenshot`} loading="lazy" borderRadius="xl" />
                {caption && (
                  <Text as="figcaption" mt={2} fontSize="sm" opacity={0.75}>
                    {caption}
                  </Text>
                )}
              </Box>
            ))}
          </SimpleGrid>
        </Part>
      )}

      <Box mt={[8, 10]}>
        <CtaBanner icon={FaFlagCheckered} title="Where it stands" text={status || "Ask me anything about this project."}>
          <Flex gap={3} wrap="wrap" justify="center" flexShrink={0}>
            <Button as={RouterLink} to="/contact" variant="soft">
              Contact me
            </Button>
            {next.title !== title && (
              <Button as={RouterLink} to={projectPath(next)} colorScheme="teal" rightIcon={<FaArrowRight />}>
                Next: {next.title.split(" — ")[0]}
              </Button>
            )}
          </Flex>
        </CtaBanner>
      </Box>
    </Box>
  );
}
