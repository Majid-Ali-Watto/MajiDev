import { HStack, Tag, Button, Card, CardBody, CardFooter, Heading, Stack } from "@chakra-ui/react";
import PropTypes from "prop-types";
import { Element } from "react-scroll";
import { Link as RouterLink } from "react-router-dom";

import SectionHeader from "./SectionHeader";
import CardGrid from "./CardGrid";
import CardImage from "./CardImage";
import CardText from "./CardText";
import { previewSrc } from "../data/siteContent";
import { projectPath } from "../utils/projectPath";

function CardsList({ id, heading, headingAs, list, buttons, preview, children }) {
	const showFooter = buttons?.length > 0;

	return (
		<Element id={id} className="projects">
			<SectionHeader as={headingAs} heading={heading} />
			{children}
			<CardGrid>
				{list.map((record) => {
					const page = projectPath(record);
					const image = record.imgURL || (preview ? previewSrc(record.link) : "");
					return (
						<Card
							key={record.title}
							height="100%"
							variant="filled"
							bg="card"
							borderRadius="xl"
							overflow="hidden"
							role="group"
							transition="transform 0.3s ease, box-shadow 0.3s ease"
							_hover={{ transform: "translateY(-4px)", boxShadow: "xl" }}
						>
							{image && <CardImage src={image} alt={record.title} />}
							<CardBody display="flex" flexDirection="column">
								<Stack spacing={[2, 3]} flex={1}>
									<Heading as={headingAs === "h2" ? "h3" : "h2"} size="md">
										{record.title}
									</Heading>
									{record?.stack?.length > 0 && (
										<HStack wrap="wrap" spacing={0} gap={1.5}>
											{record.stack.map((item) => (
												<Tag key={item} size="sm" borderRadius="full">
													{item}
												</Tag>
											))}
										</HStack>
									)}
									<CardText>{record.description}</CardText>
								</Stack>
							</CardBody>
							{showFooter && (
								<CardFooter pt={0}>
									<HStack spacing={0} gap={2} wrap="wrap">
										{page && (
											<Button as={RouterLink} to={page} size="sm" colorScheme="teal" aria-label={`Details of ${record.title}`}>
												Details
											</Button>
										)}
										{buttons.map((button, idx) => {
											const href = idx === 0 ? record.link : record.gLink;
											if (!href) return null;
											return (
												<Button
													key={idx}
													as="a"
													href={href}
													target="_blank"
													rel="noopener noreferrer"
													size="sm"
													colorScheme="teal"
													variant={idx === 0 && !page ? "solid" : "soft"}
												>
													{button}
												</Button>
											);
										})}
									</HStack>
								</CardFooter>
							)}
						</Card>
					);
				})}
			</CardGrid>
		</Element>
	);
}

CardsList.propTypes = {
	id: PropTypes.string.isRequired,
	heading: PropTypes.string.isRequired,
	headingAs: PropTypes.string,
	list: PropTypes.arrayOf(
		PropTypes.shape({
			imgURL: PropTypes.string,
			title: PropTypes.string,
			problem: PropTypes.string,
			description: PropTypes.string,
			link: PropTypes.string,
			gLink: PropTypes.string,
			stack: PropTypes.arrayOf(PropTypes.string)
		})
	).isRequired,
	buttons: PropTypes.arrayOf(PropTypes.string),
	preview: PropTypes.bool,
	children: PropTypes.node
};

export default CardsList;
