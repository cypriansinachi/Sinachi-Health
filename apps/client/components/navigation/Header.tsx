"use client";

import { useState } from 'react';
import {
  MagnifyingGlass,
  Bell,
  ChatTeardropText,
  Translate,
  Sparkle,
  List,
  X,
} from '@phosphor-icons/react';
import { Button, Text, Flex, HStack, Box, Spacer } from '@sinachi/ui';
import { Breadcrumbs } from './Breadcrumbs';
import { ThemeToggle } from '../theme/ThemeToggle';
import { useSidebarStore } from '../../store/sidebarStore';

function IconButton({
  title,
  onClick,
  className = '',
  children,
}: {
  title: string;
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      size="none"
      title={title}
      onClick={onClick}
      className={`w-9 h-9 flex items-center justify-center rounded-lg text-text-muted/60 hover:text-brand-primary hover:bg-brand-primary/8 transition-all ${className}`}
    >
      {children}
    </Button>
  );
}

export function Header() {
  const { toggleMobile } = useSidebarStore();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <Box as="header" className="h-[52px] min-h-[52px] border-b border-border/60 bg-background/80 backdrop-blur-md flex items-center px-3 sm:px-5 sticky top-0 z-85 transition-all duration-300">
      {/* Mobile menu toggle */}
      <Button
        variant="ghost"
        size="none"
        onClick={toggleMobile}
        className="lg:hidden p-1.5 hover:bg-brand-primary/8 rounded-lg transition-all text-text-muted/60 hover:text-brand-primary mr-2"
      >
        <List size={20} weight="bold" />
      </Button>

      {/* Breadcrumbs — visible on sm+ */}
      <Box className="hidden sm:block">
        <Breadcrumbs />
      </Box>

      <Spacer flex />

      {/* Desktop search bar */}
      <HStack
        px={4}
        py={1.5}
        className="hidden lg:flex bg-surface/30 hover:bg-surface/50 rounded-xl border border-border/50 transition-all min-w-[320px] xl:min-w-[400px] group mr-4"
      >
        <MagnifyingGlass
          size={15}
          className="mr-2 text-text-muted/40 group-focus-within:text-brand-primary transition-colors shrink-0"
        />
        <input
          type="text"
          placeholder="Search with Sinachi AI..."
          className="bg-transparent border-none outline-none w-full text-xs font-medium text-foreground placeholder:text-text-muted/40 tracking-tight"
        />
        <Sparkle
          size={12}
          className="text-brand-accent ml-1 opacity-50 group-hover:opacity-100 transition-opacity shrink-0"
        />
      </HStack>

      {/* Mobile search toggle — visible below lg */}
      <IconButton
        title="Search"
        onClick={() => setSearchOpen((v) => !v)}
        className="lg:hidden"
      >
        {searchOpen ? <X size={17} /> : <MagnifyingGlass size={17} />}
      </IconButton>

      {/* Action icons */}
      <HStack gap={0.5} className="ml-1">
        <IconButton title="Language" className="hidden sm:flex">
          <Translate size={17} />
        </IconButton>

        <Box className="scale-[0.82] origin-center">
          <ThemeToggle />
        </Box>

        <Box className="relative">
          <IconButton title="Notifications">
            <Bell size={17} />
          </IconButton>
          <Flex
            align="center"
            justify="center"
            className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 bg-brand-accent text-white text-9xs font-bold rounded-full border-[1.5px] border-background pointer-events-none"
          >
            <Text as="span" variant="micro" className="text-white font-bold leading-none">
              3
            </Text>
          </Flex>
        </Box>

        <IconButton title="Messages" className="hidden sm:flex">
          <ChatTeardropText size={17} />
        </IconButton>
      </HStack>

      {/* Mobile search overlay */}
      {searchOpen && (
        <Box className="absolute left-0 right-0 top-full border-b border-border/60 bg-background/95 backdrop-blur-md px-3 py-2.5 lg:hidden z-80 animate-in slide-in-from-top-1 duration-200">
          <HStack
            px={3}
            py={2}
            className="bg-surface/40 rounded-xl border border-border/50 group w-full"
          >
            <MagnifyingGlass
              size={15}
              className="mr-2 text-text-muted/40 group-focus-within:text-brand-primary transition-colors shrink-0"
            />
            <input
              type="text"
              placeholder="Search with Sinachi AI..."
              autoFocus
              className="bg-transparent border-none outline-none w-full text-xs font-medium text-foreground placeholder:text-text-muted/40 tracking-tight"
            />
            <Sparkle
              size={12}
              className="text-brand-accent ml-1 opacity-50 shrink-0"
            />
          </HStack>
        </Box>
      )}
    </Box>
  );
}
