import assert from "node:assert/strict";
import test from "node:test";
import {allowedRoute,allowedSetCookie,selectedCookies} from "../src/lib/django/policy.ts";
const q=(value="")=>new URLSearchParams(value);
test("gateway permits only known methods and routes",()=>{
 assert.equal(allowedRoute("POST",["auth","login"],q()),true);
 assert.equal(allowedRoute("GET",["business","content"],q("page=2")),true);
 for(const [method,parts,query] of [["DELETE",["business","content"],""],["GET",["admin"],""],["GET",["auth","../accounts"],""],["GET",["business","content"],"url=https://example.com"],["GET",["business","content"],"page=2&page=3"],["POST",["auth","login"],"page=1"],["GET",["business","public","content","staff"],""]])assert.equal(allowedRoute(method,parts,q(query)),false);
});
test("legacy and unrelated cookies never reach Django",()=>{
 assert.equal(selectedCookies("mayport_session=old; __Host-mayport_django_session=valid; unrelated=secret; __Host-mayport_csrf=token",true),"__Host-mayport_django_session=valid; __Host-mayport_csrf=token");
 assert.equal(selectedCookies("mayport_django_session=insecure; __Host-mayport_django_session=valid",true),"__Host-mayport_django_session=valid");
});
test("cookie relay rejects domain, missing secure and unexpected names",()=>{
 const valid="__Host-mayport_django_session=abc; Path=/; Secure; HttpOnly; SameSite=Lax";
 assert.equal(allowedSetCookie(valid,true),true);
 for(const value of [valid+"; Domain=example.com",valid.replace("; Secure",""),valid.replace("; HttpOnly",""),valid.replace("__Host-mayport_django_session","mayport_session")])assert.equal(allowedSetCookie(value,true),false);
});

test("ambiguous traversal, invalid UUID and write query parameters are rejected",()=>{
 for(const parts of [["auth","%2e%2e"],["business","content","not-a-uuid"],["business","staff","resources","a/b"],["business","content","a".repeat(161)]])assert.equal(allowedRoute("GET",parts,q()),false);
 assert.equal(allowedRoute("GET",["business","content"],q("page=0")),false);
 assert.equal(allowedRoute("GET",["business","content"],q("page=10001")),false);
});

test("edge IP requires authenticated ingress and a single valid address",async()=>{
 const {trustedEdgeIp}=await import("../src/lib/django/edge-trust.ts");
 const secret="fixture-only-distinct-edge-secret-1234567890-abcdef";
 assert.equal(trustedEdgeIp(new Headers({"cf-connecting-ip":"192.0.2.1"}),secret),null);
 assert.equal(trustedEdgeIp(new Headers({"x-mayport-edge-key":"fake","cf-connecting-ip":"192.0.2.1"}),secret),null);
 assert.equal(trustedEdgeIp(new Headers({"x-mayport-edge-key":secret,"cf-connecting-ip":"192.0.2.1, 192.0.2.2"}),secret),null);
 assert.equal(trustedEdgeIp(new Headers({"x-mayport-edge-key":secret,"cf-connecting-ip":"2001:db8::1"}),secret),"2001:db8::1");
});
