
import { supabase } from '../config/supabase.js';
import { sendAuthEmail } from './emailservice.js';

const initialRetryDelay = 2 * 60 * 1000;
const maximumRetryDelay = 30 * 60 * 1000;
let consecutiveClaimFailures = 0;
let retryAfter = 0;
let isProcessingQueue = false;

// Process pending authentication emails
export async function processAuthEmailQueue({ force = false } = {}) {
  if (isProcessingQueue) return;
  if (!force && Date.now() < retryAfter) return;

  isProcessingQueue = true;

  try {
    // Safely claim up to 5 pending emails
    let queuedEmails;

    try {
      const { data, error } = await supabase.rpc(
        'claim_auth_email_queue',
        { batch_size: 5 }
      );

      if (error) throw error;

      queuedEmails = data;

    } catch (error) {
      consecutiveClaimFailures = Math.min(consecutiveClaimFailures + 1, 10);
      const retryDelay = Math.min(
        initialRetryDelay * (2 ** (consecutiveClaimFailures - 1)),
        maximumRetryDelay
      );
      retryAfter = Date.now() + retryDelay;

      console.error('Could not claim authentication emails; retrying later.', {
        message: error.message || String(error),
        cause: error.cause?.message || error.cause?.code || null,
        retryInMinutes: Math.ceil(retryDelay / 60000)
      });
      return;
    }

    const recovered = consecutiveClaimFailures > 0;
    consecutiveClaimFailures = 0;
    retryAfter = 0;

    if (recovered) {
      console.log('Authentication email queue connection recovered.');
    }

    if (!queuedEmails || queuedEmails.length === 0) {
      return;
    }

    for (const queuedEmail of queuedEmails) {
      try {
        const { user, email_data } = queuedEmail.payload || {};

        if (!user || !email_data) {
          throw new Error('Invalid authentication email payload.');
        }

        const actionType = email_data.email_action_type;

        if (typeof actionType !== 'string' || !actionType.trim()) {
          throw new Error('Missing or invalid authentication email action type.');
        }

        // Build the Supabase confirmation link
        const buildConfirmationUrl = (tokenHash) => {
          if (!tokenHash) {
            throw new Error('Missing email verification token hash.');
          }

          const url = new URL(
            '/auth/v1/verify',
            process.env.SUPABASE_URL
          );

          const params = new URLSearchParams({
            token: tokenHash,
            type: actionType
          });

          if (email_data.redirect_to) {
            params.set('redirect_to', email_data.redirect_to);
          }

          url.search = params.toString();
          return url.toString();
        };

        // Handle email changes (both secure double-confirmation and single-confirmation)
        if (actionType === 'email_change') {
          const hasSecureTokens = Boolean(
            user.email &&
            user.new_email &&
            email_data.token &&
            email_data.token_new &&
            email_data.token_hash &&
            email_data.token_hash_new
          );

          if (hasSecureTokens) {
            await sendAuthEmail({
              to: user.email,
              actionType,
              confirmationUrl: buildConfirmationUrl(
                email_data.token_hash_new
              ),
              token: email_data.token,
              oldEmail: user.email,
              newEmail: user.new_email
            });

            await sendAuthEmail({
              to: user.new_email,
              actionType,
              confirmationUrl: buildConfirmationUrl(
                email_data.token_hash
              ),
              token: email_data.token_new,
              oldEmail: user.email,
              newEmail: user.new_email
            });
          } else {
            const targetEmail = user.new_email || user.email;

            if (!targetEmail || !email_data.token_hash) {
              throw new Error('Missing email-change verification details.');
            }

            await sendAuthEmail({
              to: targetEmail,
              actionType,
              confirmationUrl: buildConfirmationUrl(email_data.token_hash),
              token: email_data.token,
              oldEmail: user.email,
              newEmail: user.new_email
            });
          }
        } else {
          if (!user.email) {
            throw new Error('Missing authentication email recipient.');
          }

          const isReauthentication =
            actionType === 'reauthentication';

          const isNotification =
            actionType.endsWith('_notification');

          let confirmationUrl;

          if (!isReauthentication && !isNotification) {
            confirmationUrl = buildConfirmationUrl(
              email_data.token_hash
            );
          }

          await sendAuthEmail({
            to: user.email,
            actionType,
            confirmationUrl,
            token: email_data.token,
            oldEmail: email_data.old_email,
            newEmail: user.new_email,
            phone: user.phone,
            oldPhone: email_data.old_phone,
            provider: email_data.provider,
            factorType: email_data.factor_type
          });
        }

        // Mark the email as successfully sent
        const { error: sentError } = await supabase
          .from('auth_email_queue')
          .update({
            status: 'sent',
            processing_at: null,
            last_error: null
          })
          .eq('id', queuedEmail.id)
          .eq('status', 'processing');

        if (sentError) {
          console.error(
            'Email sent, but status update failed:',
            sentError.message
          );
        } else {
          console.log(
            `Authentication email ${queuedEmail.id} sent successfully.`
          );
        }

      } catch (sendError) {
        console.error(
          'Authentication email failed:',
          sendError.message
        );

        // Retry up to 5 times
        const newStatus =
          queuedEmail.attempts >= 5 ? 'failed' : 'pending';

        const { error: failedUpdateError } = await supabase
          .from('auth_email_queue')
          .update({
            status: newStatus,
            processing_at: null,
            last_error: sendError.message
          })
          .eq('id', queuedEmail.id)
          .eq('status', 'processing');

        if (failedUpdateError) {
          console.error(
            'Could not update failed email:',
            failedUpdateError.message
          );
        }
      }
    }
  } finally {
    isProcessingQueue = false;
  }
}

