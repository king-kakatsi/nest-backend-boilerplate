import { createParamDecorator, ExecutionContext } from '@nestjs/common';





// _____________________________________________________________________________
// __________________________ CURRENT USER DECORATOR ___________________________


/**
 * CurrentUser
 * 
 * Custom parameter decorator used to extract theauthenticated user object from 
 * the HTTP request. It can return the full user document or a specific property 
 * if a string key is provided as an argument.
 * 
 * @example
 * findMe(@CurrentUser() user: UserDocument)
 * getUserId(@CurrentUser('_id') userId: string)
 */
export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    
    return data ? user?.[data] : user;
  },
);


// ________________________ END - CURRENT USER DECORATOR _______________________
// _____________________________________________________________________________
