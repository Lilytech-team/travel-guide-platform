import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { Footer } from "@/components/footer";
import { MascotButton } from "@/components/mascot-button";
import { Navbar } from "@/components/navbar";
import { ProfileForm } from "@/components/profile-form";
import { ProfileLoginPrompt } from "@/components/profile-login-prompt";
import { UserAvatar } from "@/components/user-avatar";
import { getViewer } from "@/lib/auth/viewer";
import { LOCALE_TAG } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { commentCounts } from "@/lib/users/store";
import { getTimeZone } from "@/lib/site/time";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.profile.title, robots: { index: false } };
}

export default function ProfilePage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-page pt-[72px]">
        <Suspense fallback={<div className="h-[161px] border-b border-line bg-surface" />}>
          <Profile />
        </Suspense>
      </main>
      <Footer />
      <MascotButton />
    </>
  );
}

async function Profile() {
  const session = await getViewer();
  if (!session) return <ProfileLoginPrompt />;
  const { user } = session;
  const { locale, t } = await getI18n();
  const dateFormat = new Intl.DateTimeFormat(LOCALE_TAG[locale], {
    month: "2-digit",
    year: "numeric",
    timeZone: await getTimeZone(),
  });
  const comments = (await commentCounts([user.id])).get(user.id) ?? 0;

  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[856px] flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <UserAvatar name={user.name} image={user.image} size={64} />
            <div className="flex min-w-0 flex-col">
              <h1 className="truncate text-2xl leading-8 font-semibold text-ink/90">{user.name}</h1>
              {user.country && <p className="text-base leading-6 text-ink/60">{user.country}</p>}
            </div>
          </div>
          <dl className="flex gap-6 sm:gap-0">
            <Stat icon="/images/icon-star-line.svg" label={t.profile.comments} value={String(comments)} />
            <Stat icon="/images/icon-calendar.svg" label={t.profile.joined} value={dateFormat.format(user.createdAt)} />
          </dl>
        </div>
      </section>
      <div className="mx-auto max-w-[680px] px-4 py-6">
        <ProfileForm
          user={{ name: user.name, email: user.email, image: user.image ?? null, country: user.country ?? "" }}
          canDelete={user.role === "user"}
        />
      </div>
    </>
  );
}

function Stat({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse items-center gap-1 sm:w-[153px]">
      <dt className="flex items-center gap-1 text-xs leading-[1.43] text-ink/60">
        <Image src={icon} alt="" width={16} height={16} className="opacity-60" />
        {label}
      </dt>
      <dd className="text-2xl leading-6 font-semibold text-ink/90">{value}</dd>
    </div>
  );
}
