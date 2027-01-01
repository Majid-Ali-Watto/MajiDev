/** @format */

import { Box, Button, Flex } from "@chakra-ui/react";
import { FaGithub } from "react-icons/fa";
import { FaNpm } from "react-icons/fa6";
import { useSearchParams } from "react-router-dom";
import useContent from "../hooks/useContent";
import CardsList from "../ui/CardsList";
import CtaBanner from "../ui/CtaBanner";
import Packages from "./Packages";
import { devGithub, devNpm } from "../data/generic-data";
import { projectTypes } from "../data/projectTypes";

const ALL = "All";

function Projects() {
	const projects = useContent("projects");
	const [params, setParams] = useSearchParams(); // in the address, so a filtered list can be shared
	const countOf = (type) => projects.filter(({ category }) => category === type).length;
	const types = projectTypes.filter(countOf);
	const shown = types.find((type) => type === params.get("type")) ?? ALL;
	return (
		<>
			<CardsList
				id="projects"
				heading="Projects"
				list={shown === ALL ? projects : projects.filter(({ category }) => category === shown)}
				buttons={["Live Preview", "Visit GitHub"]}
				preview
			>
				{types.length > 1 && (
					<Flex role="group" aria-label="Filter projects" wrap="wrap" gap={2} mb={[4, 6]}>
						{[ALL, ...types].map((type) => (
							<Button
								key={type}
								size="sm"
								borderRadius="full"
								{...(type === shown ? { colorScheme: "teal" } : { bg: "card" })}
								aria-pressed={type === shown}
								onClick={() => setParams(type === ALL ? {} : { type }, { replace: true, preventScrollReset: true })}
							>
								{type}
								<Box as="span" ml={2} fontWeight="500" opacity={type === shown ? 1 : 0.7}>
									{type === ALL ? projects.length : countOf(type)}
								</Box>
							</Button>
						))}
					</Flex>
				)}
			</CardsList>
			<Packages />
			<CtaBanner icon={FaGithub} title="Want to see more?" text="Explore the rest of my projects, experiments and open-source work.">
				<Flex gap={3} wrap="wrap" justify="center" flexShrink={0}>
					<Button as="a" href={devNpm} target="_blank" rel="noopener noreferrer" variant="soft" leftIcon={<FaNpm />}>
						npm profile
					</Button>
					<Button as="a" href={devGithub} target="_blank" rel="noopener noreferrer" colorScheme="teal" leftIcon={<FaGithub />}>
						Explore on GitHub
					</Button>
				</Flex>
			</CtaBanner>
		</>
	);
}

export default Projects;
