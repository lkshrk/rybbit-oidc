"use client";

import { SiOpenid } from "@icons-pack/react-simple-icons";
import { useExtracted } from "next-intl";
import { AuthError } from "@/components/auth/AuthError";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth";
import { useConfigs } from "@/lib/configs";
import { IS_CLOUD } from "@/lib/const";

const OIDC_PROVIDER_ID = "oidc";

type SocialProvider = Parameters<typeof authClient.signIn.social>[0]["provider"];

export function useOidcConfig() {
  const { configs, isLoading } = useConfigs();
  return {
    isLoading,
    provider: configs?.oidcProvider ?? null,
    credentialLoginDisabled: Boolean(configs?.disableCredentialLogin),
  };
}

interface OidcButtonProps {
  onError: (error: string) => void;
  callbackURL?: string;
  mode?: "signin" | "signup";
}

export function OidcButton({ onError, callbackURL, mode = "signin" }: OidcButtonProps) {
  const t = useExtracted();
  const { provider, credentialLoginDisabled } = useOidcConfig();
  if (!provider) return null;

  const signIn = async () => {
    try {
      // better-auth 1.7 serves generic OAuth providers through the core social sign-in endpoint.
      const { error } = await authClient.signIn.social({
        provider: OIDC_PROVIDER_ID as SocialProvider,
        ...(callbackURL ? { callbackURL } : {}),
        ...(mode === "signup" && callbackURL ? { newUserCallbackURL: callbackURL } : {}),
      });
      if (error) onError(error.message ?? String(error));
    } catch (error) {
      onError(String(error));
    }
  };

  return (
    <>
      <Button type="button" onClick={signIn} className="h-11">
        <SiOpenid />
        {provider.name}
      </Button>
      {!IS_CLOUD && !credentialLoginDisabled && (
        <div className="relative flex items-center text-xs uppercase">
          <div className="flex-1 border-t border-neutral-200 dark:border-neutral-800" />
          <span className="px-3 text-muted-foreground">{t("Or continue with email")}</span>
          <div className="flex-1 border-t border-neutral-200 dark:border-neutral-800" />
        </div>
      )}
    </>
  );
}

interface OidcOnlyProps extends OidcButtonProps {
  error: string;
}

export function OidcOnly({ error, ...buttonProps }: OidcOnlyProps) {
  return (
    <div className="flex flex-col gap-4">
      <OidcButton {...buttonProps} />
      <AuthError error={error} />
    </div>
  );
}
