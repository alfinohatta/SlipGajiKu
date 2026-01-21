'use client';

/**
 * @fileoverview Komponen Header aplikasi yang berisi logo, menu navigasi utama,
 * dan dropdown profil pengguna.
 */

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, ChevronDown, Calculator, History, Users, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

// Komponen untuk menampilkan logo perusahaan.
const CompanyLogo = () => (
  <Link href="/" className="flex items-center gap-2">
    <svg className="size-7" viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M39.3171 0L0 22.581V68.1399L39.3171 45.559V0Z" fill="currentColor" />
      <path d="M44.6829 0L84 22.581V68.1399L44.6829 45.559V0Z" fill="currentColor" />
      <path d="M42 84L84 61.419V72.7101L42 95.2911V84Z" opacity="0.5" fill="currentColor" />
      <path d="M42 84L0 61.419V72.7101L42 95.2911V84Z" opacity="0.5" fill="currentColor" />
      <path d="M84 22.721L42 45.4419L0 22.721L42 0L84 22.721Z" fill="currentColor" />
    </svg>
    <span className="text-xl font-bold font-headline">SlipGajiKu</span>
  </Link>
);

// Data untuk item-item di dalam mega menu.
const components: { title: string; href: string; description: string, icon: React.ElementType }[] = [
  {
    title: 'Kalkulator Gaji',
    href: '/calculator',
    icon: Calculator,
    description: 'Hitung gaji karyawan dengan bonus, lembur, dan potongan secara akurat.',
  },
  {
    title: 'Riwayat Penggajian',
    href: '/history',
    icon: History,
    description: 'Lihat, filter, dan kelola semua arsip slip gaji yang pernah dibuat.',
  },
  {
    title: 'Data Karyawan',
    href: '/employees',
    icon: Users,
    description: 'Kelola dan lihat daftar semua karyawan yang terdaftar di sistem.',
  },
];

/**
 * Komponen utama Header.
 */
const Header = () => {
  // Mengambil data pengguna dan fungsi logout dari context.
  const { user, logout } = useAuth();
  // Mendapatkan inisial pengguna untuk fallback avatar.
  const userInitial = user ? user.nama.charAt(0).toUpperCase() : '?';

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {/* Logo, hanya tampil di layar medium ke atas */}
        <div className="mr-4 hidden md:flex">
          <CompanyLogo />
        </div>
        
        {/* Menu Navigasi */}
        <div className="flex-1 flex items-center justify-start">
          <NavigationMenu>
            <NavigationMenuList>
                {/* Tautan Dashboard */}
                <NavigationMenuItem>
                    <Link href="/" legacyBehavior passHref>
                    <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                        Dashboard
                    </NavigationMenuLink>
                    </Link>
                </NavigationMenuItem>

              {/* Mega Menu "Fitur" */}
              <NavigationMenuItem>
                <NavigationMenuTrigger>Fitur</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] ">
                    {components.map((component) => (
                      <ListItem
                        key={component.title}
                        title={component.title}
                        href={component.href}
                        icon={component.icon}
                      >
                        {component.description}
                      </ListItem>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              {/* Tautan Bantuan */}
              <NavigationMenuItem>
                <Link href="/help" legacyBehavior passHref>
                  <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                    Bantuan
                  </NavigationMenuLink>
                </Link>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Dropdown Profil Pengguna */}
        <div className="flex flex-1 items-center justify-end space-x-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-auto px-2 justify-start gap-2">
                <Avatar className="h-8 w-8">
                   {/* Avatar diambil dari DiceBear untuk variasi, berdasarkan email pengguna. */}
                   <AvatarImage src={`https://api.dicebear.com/8.x/lorelei/svg?seed=${user?.email}`} alt={user?.nama} />
                  <AvatarFallback>{userInitial}</AvatarFallback>
                </Avatar>
                {/* Info pengguna, hanya tampil di layar small ke atas */}
                <div className="hidden sm:flex flex-col items-start">
                    <span className="text-sm font-medium">{user?.nama}</span>
                    <span className="text-xs text-muted-foreground -mt-1">{user?.jabatan}</span>
                </div>
                <ChevronDown className="ml-1 h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user?.nama}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Keluar</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

// Komponen ListItem untuk item di dalam mega menu.
const ListItem = React.forwardRef<
  React.ElementRef<'a'>,
  React.ComponentPropsWithoutRef<'a'> & { title: string, icon: React.ElementType }
>(({ className, title, children, icon: Icon, href, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          href={href!}
          ref={ref}
          className={cn(
            'block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground',
            className
          )}
          {...props}
        >
            <div className="flex items-center gap-2">
                <Icon className="h-5 w-5 text-primary" />
                <div className="text-sm font-medium leading-none">{title}</div>
            </div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground pl-7">
            {children}
          </p>
        </Link>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = 'ListItem';

export default Header;
