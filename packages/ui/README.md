# Sinachi UI (@sinachi/ui)

The `@sinachi/ui` package provides a robust, type-safe, and highly scalable component library designed for high-performance React applications. It focuses on composability, strict design token adherence, and fully responsive layouts.

## 🧱 Layout Primitives (`layout.tsx`)
These components form the spatial backbone of the application. They are designed to replace standard wrapper `div` elements, establishing a strict, token-aware margin and padding system to guarantee visual consistency. 

All spacing, gap, and grid utilities map dynamically to predefined Tailwind CSS safe-lists.

### `Box`
The foundational primitive. It acts as an enhanced `div` that accepts responsive spacing tokens.
**Usage:**
```tsx
import { Box } from "@sinachi/ui";

// Renders a div with padding 4 (1rem) on mobile, and padding 8 (2rem) on md screens
<Box p={{ initial: 4, md: 8 }} className="bg-surface rounded-xl">
  Content here
</Box>
```

### `Flex`, `Stack`, `VStack`, `HStack`
Layout components built on top of `Box` using Flexbox.
- **`Flex`**: Generalized flex container.
- **`HStack`**: Standardized horizontal wrapper (row) with centered alignment.
- **`VStack` / `Stack`**: Standardized vertical wrapper (column).

**Usage:**
```tsx
import { Flex, HStack, VStack } from "@sinachi/ui";

<VStack gap={4}>
  <HStack justify="between" align="center">
    <Title>Dashboard</Title>
    <Button>Export</Button>
  </HStack>
  <Flex wrap="wrap" gap={6}>...</Flex>
</VStack>
```

### `Grid`
A grid wrapper that calculates token-aware column arrays.
**Usage:**
```tsx
import { Grid } from "@sinachi/ui";

<Grid cols={{ initial: 1, md: 2, lg: 4 }} gap={6}>
  <Card />
  <Card />
</Grid>
```

### `Container`
A generic screen constraint wrapper.

### `Spacer`
A utility layout component designed specifically to act as a responsive spring inside flex containers, pushing adjacent siblings to opposite ends.
*Note: For static spacing between elements, always use the `gap` prop on a parent `Stack` or `Grid`.*
**Usage:**
```tsx
import { HStack, Spacer } from "@sinachi/ui";

<HStack className="w-full">
  <Logo />
  <Spacer flex /> {/* Pushes UserProfile to the far right */}
  <UserProfile />
</HStack>
```

---

## 🔤 Typography (`typography.tsx`)
A strictly themed polymorphic typography system using the `as` prop to separate semantic HTML tags from aesthetic presentation.

### `Heading`
Used for semantic hierarchy (`h1` through `h6`).
**Usage:**
```tsx
import { Heading } from "@sinachi/ui";

// Renders an <h3> tag but styled as an h4
<Heading as="h3" variant="h4">
  Section Title
</Heading>
```

### `Text`
Used for generalized body content, labels, warnings, and code blocks.
**Usage:**
```tsx
import { Text } from "@sinachi/ui";

<Text as="p" variant="body-large">Main description text.</Text>
<Text as="span" variant="tiny">Last updated 10 mins ago</Text>
```

---

## 📊 Data Display (`data-display.tsx`)
Specialized aesthetic components representing medical, user context, or metrics states.

### `Badge`
A compact label indicating status or category. Available variants: `brand`, `secondary`, `accent`, `success`, `error`, `warning`, `info`, `outline`.
**Usage:**
```tsx
import { Badge } from "@sinachi/ui";

<Badge variant="success">Healthy</Badge>
<Badge variant="error">High Risk</Badge>
```

### `MetricCard`
A compound component combining icons, layout primitives, and typography into a responsive dashboard overview card.
**Usage:**
```tsx
import { MetricCard } from "@sinachi/ui";
import { Heartbeat } from "@phosphor-icons/react";

<MetricCard 
  icon={Heartbeat} 
  label="Heart Rate" 
  value="72" 
  unit="bpm" 
  status="Healthy" 
/>
```

---

## 🛠️ Utility Primitives (`utilities.tsx`)
Logic-based, declarative components designed to replace messy ternary operators and logical ANDs in your JSX.

### `Show`
Renders its children only if the `when` prop evaluates to `true`. Otherwise, it can optionally render a `fallback`.
**Usage:**
```tsx
import { Show } from "@sinachi/ui";

<Show when={isDataLoaded} fallback={<LoadingSpinner />}>
  <DashboardData />
</Show>
```

### `Hide`
Renders its children only if the `when` prop evaluates to `false`. Returns `null` if the condition is true.
**Usage:**
```tsx
import { Hide } from "@sinachi/ui";

<Hide when={isDesktopView}>
  <MobileMenuHamburger /> 
</Hide>
```

